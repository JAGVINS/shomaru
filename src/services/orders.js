import { functions, isSupabaseConfigured } from '../lib/supabase'

const ATTEMPT = 'shomaru-order-attempt'
const LAST = 'shomaru-last-order'

const read = key => { try { return JSON.parse(sessionStorage.getItem(key)) } catch { return null } }

// Retrying the same order reuses its key, so a lost reply cannot create a duplicate.
function keyFor(order) {
  const fingerprint = JSON.stringify(order)
  const saved = read(ATTEMPT)
  if (saved?.fingerprint === fingerprint) return saved.key
  const b = crypto.getRandomValues(new Uint8Array(16)) // randomUUID() needs https
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  const hex = [...b].map(x => x.toString(16).padStart(2, '0')).join('')
  const key = hex.replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-')
  sessionStorage.setItem(ATTEMPT, JSON.stringify({ fingerprint, key }))
  return key
}

/** The server decides prices and stock; expectedTotal only detects a change. */
export async function placeCodOrder(customer, items, expectedTotal) {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured')
  const order = {
    customer,
    items: items.map(i => ({ product_id: i.id, size: i.size, quantity: i.qty })),
    expected_total: expectedTotal,
  }
  const { data } = await functions.post('/create-cod-order', { ...order, idempotency_key: keyFor(order) })
  sessionStorage.removeItem(ATTEMPT)
  // Guests cannot read orders back, so keep what the confirmation page shows.
  sessionStorage.setItem(LAST, JSON.stringify({
    number: data.id.slice(0, 8).toUpperCase(),
    total: data.total,
    phone: customer.phone,
    items: items.map(i => ({ name: i.name, size: i.size, qty: i.qty })),
  }))
}

export const lastOrder = () => read(LAST)
