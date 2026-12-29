import { defineStore } from 'pinia'
import { isSupabaseConfigured } from '../lib/supabase'

const KEY = 'shomaru-cart'
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
// Bags saved while browsing the demo catalogue hold ids the database never had.
const knownId = id => !isSupabaseConfigured || UUID.test(id)

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(data) ? data.filter(i => i && i.id && knownId(i.id) && i.size && Number(i.qty) > 0) : []
  } catch {
    return []
  }
}

const clampQty = q => Math.min(8, Math.max(1, Math.floor(Number(q)) || 1))

export const useCart = defineStore('cart', {
  state: () => ({ items: load() }),
  getters: {
    count: s => s.items.reduce((n, i) => n + i.qty, 0),
    total: s => s.items.reduce((n, i) => n + i.price * i.qty, 0),
  },
  actions: {
    persist() {
      // Storage can be full or blocked; the bag still works until the page closes.
      try { localStorage.setItem(KEY, JSON.stringify(this.items)) } catch { /* not saved */ }
    },
    /** Pick up changes made in another tab. */
    reload(event) {
      if (event.key === KEY || event.key === null) this.items = load()
    },
    add(product, size, qty = 1) {
      if (!product || !size) return
      const row = this.items.find(i => i.id === product.id && i.size === size)
      if (row) row.qty = clampQty(row.qty + clampQty(qty))
      else this.items.push({ id: product.id, name: product.name, price: product.price, image: product.image, size, qty: clampQty(qty) })
      this.persist()
    },
    remove(id, size) {
      this.items = this.items.filter(i => !(i.id === id && i.size === size))
      this.persist()
    },
    clear() {
      this.items = []
      this.persist()
    },
    /** Bring saved prices up to date. Returns the reasons the bag cannot be ordered. */
    refresh(products) {
      const byId = new Map(products.map(p => [p.id, p]))
      const wanted = new Map()
      const problems = new Set()
      for (const i of this.items) {
        const p = byId.get(i.id)
        if (!p || !p.sizes.includes(i.size)) {
          problems.add(`${i.name} (size ${i.size}) is no longer available. Please remove it from your bag.`)
          continue
        }
        i.name = p.name
        i.price = p.price
        i.image = p.image
        wanted.set(p.id, (wanted.get(p.id) || 0) + i.qty)
        if (wanted.get(p.id) > p.stock) {
          problems.add(p.stock ? `Only ${p.stock} of ${p.name} left. Please reduce the quantity.` : `${p.name} is sold out. Please remove it from your bag.`)
        }
      }
      this.persist()
      return [...problems]
    },
    update(item, qty) {
      item.qty = clampQty(qty)
      this.persist()
    },
  },
})
