// Public endpoint: validates a guest's Cash on Delivery order and saves it
// through public.create_cod_order(), which only the secret key may call.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { type Order, sendOrderEmail } from './notify.ts'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
const MAX_QTY = 8
const MAX_LINES = 20

// Business outcomes raised by the database function.
const CONFLICTS = ['EMPTY_ORDER', 'ITEM_UNAVAILABLE', 'OUT_OF_STOCK', 'TOTAL_CHANGED']

const secretKey = Deno.env.get('SUPABASE_SECRET_KEYS')
  ? JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!).default
  : Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
const supabase = createClient(Deno.env.get('SUPABASE_URL')!, secretKey!, {
  auth: { persistSession: false, autoRefreshToken: false },
})

const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })

const text = (v: unknown) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : '')
const between = (v: string, min: number, max: number) => v.length >= min && v.length <= max

// deno-lint-ignore no-explicit-any
function parse(body: any) {
  const c = body?.customer ?? {}
  const customer = {
    name: text(c.name),
    email: text(c.email).toLowerCase(),
    phone: text(c.phone).replace(/[\s-]/g, '').replace(/^(\+91|91(?=\d{10}$)|0)/, ''),
  }
  const address = { address: text(c.address), city: text(c.city), state: text(c.state), pincode: text(c.pincode) }

  const invalid: string[] = []
  if (!between(customer.name, 2, 100)) invalid.push('name')
  if (customer.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) invalid.push('email')
  if (!/^[6-9]\d{9}$/.test(customer.phone)) invalid.push('phone')
  if (!between(address.address, 8, 300)) invalid.push('address')
  if (!between(address.city, 2, 80)) invalid.push('city')
  if (!between(address.state, 2, 80)) invalid.push('state')
  if (!/^[1-9]\d{5}$/.test(address.pincode)) invalid.push('pincode')

  if (typeof body?.idempotency_key !== 'string' || !UUID.test(body.idempotency_key)) invalid.push('idempotency_key')
  if (!Number.isInteger(body?.expected_total)) invalid.push('expected_total')

  const raw = Array.isArray(body?.items) ? body.items : []
  // deno-lint-ignore no-explicit-any
  const items = raw.map((i: any) => ({ product_id: i?.product_id, size: i?.size, quantity: i?.quantity }))
  // deno-lint-ignore no-explicit-any
  const itemOk = (i: any) => typeof i.product_id === 'string' && UUID.test(i.product_id) &&
    Number.isInteger(i.size) && i.size > 0 && i.size < 100 &&
    Number.isInteger(i.quantity) && i.quantity >= 1 && i.quantity <= MAX_QTY
  if (!items.length || items.length > MAX_LINES || !items.every(itemOk)) invalid.push('items')

  return { customer, address, items, invalid }
}

// The order is already saved, so a failed email is only logged.
async function notifyOwner(orderId: string) {
  const apiKey = Deno.env.get('RESEND_API_KEY')
  const to = Deno.env.get('ORDER_NOTIFY_EMAIL')
  if (!apiKey || !to) return
  try {
    const { data, error } = await supabase.from('orders')
      .select('id, customer_name, customer_email, customer_phone, shipping_address, subtotal, shipping_charge, total_amount, order_items(product_name, selected_size, quantity, subtotal)')
      .eq('id', orderId)
      .order('id', { referencedTable: 'order_items' })
      .single()
    if (error) throw error
    await sendOrderEmail(data as unknown as Order, apiKey, to, Deno.env.get('ORDER_FROM_EMAIL') || 'SHOMARU Orders <onboarding@resend.dev>')
  } catch (e) {
    console.error('order email failed', orderId, e instanceof Error ? e.message : e)
  }
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return reply(405, { error: 'METHOD_NOT_ALLOWED' })

  let body
  try { body = await req.json() } catch { return reply(400, { error: 'INVALID', fields: [] }) }

  const { customer, address, items, invalid } = parse(body)
  if (invalid.length) return reply(400, { error: 'INVALID', fields: invalid })

  const { data, error } = await supabase.rpc('create_cod_order', {
    p_idempotency_key: body.idempotency_key,
    p_customer: customer,
    p_address: address,
    p_items: items,
    p_expected_total: body.expected_total,
  })
  if (error) {
    if (CONFLICTS.includes(error.message)) return reply(409, { error: error.message, detail: error.details })
    if (error.message === 'TOO_MANY_ORDERS') return reply(429, { error: error.message })
    console.error('create_cod_order failed', error.code, error.message)
    return reply(500, { error: 'SERVER_ERROR' })
  }
  // Runs after the reply, so the customer never waits for it.
  // @ts-ignore EdgeRuntime is provided by Supabase
  EdgeRuntime.waitUntil(notifyOwner(data.id))
  return reply(200, data)
})
