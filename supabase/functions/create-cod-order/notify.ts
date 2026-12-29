// Emails the shop owner about a new order through Resend.
// Off until RESEND_API_KEY and ORDER_NOTIFY_EMAIL are set as function secrets.

export type Order = {
  id: string
  customer_name: string
  customer_email: string
  customer_phone: string
  shipping_address: { address: string; city: string; state: string; pincode: string }
  subtotal: number
  shipping_charge: number
  total_amount: number
  order_items: { product_name: string; selected_size: number; quantity: number; subtotal: number }[]
}

const rupees = (n: number) => `₹${Number(n).toLocaleString('en-IN')}`

export function orderEmail(o: Order) {
  const number = o.id.slice(0, 8).toUpperCase() // same number the customer sees
  const a = o.shipping_address
  const hello = encodeURIComponent(`Hello ${o.customer_name}, this is SHOMARU about your order ${number}.`)
  return {
    subject: `New order ${number}: ${rupees(o.total_amount)} (Cash on Delivery)`,
    text: [
      `New order ${number}`,
      '',
      ...o.order_items.map(i => `${i.product_name}, size ${i.selected_size} × ${i.quantity}: ${rupees(i.subtotal)}`),
      '',
      `Subtotal: ${rupees(o.subtotal)}`,
      `Shipping: ${o.shipping_charge ? rupees(o.shipping_charge) : 'Free'}`,
      `Collect in cash: ${rupees(o.total_amount)}`,
      '',
      'Deliver to',
      o.customer_name,
      a.address,
      `${a.city}, ${a.state} ${a.pincode}`,
      `Mobile: +91 ${o.customer_phone}`,
      `Email: ${o.customer_email}`,
      '',
      `WhatsApp the customer: https://wa.me/91${o.customer_phone}?text=${hello}`,
    ].join('\n'),
  }
}

export async function sendOrderEmail(order: Order, apiKey: string, to: string, from: string) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `new-order/${order.id}`, // a retried order is not emailed twice
    },
    body: JSON.stringify({ from, to, ...orderEmail(order) }),
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`)
}
