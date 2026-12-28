import { isSupabaseConfigured, publicImageUrl, rest } from '../lib/supabase'
import { PAGE_SIZE, PRICE_BANDS, SORTS } from '../data/catalog'

// Demo rows are for local development only. A production build without Supabase
// credentials shows an error instead of pretending to have a catalogue.
export const isDemo = import.meta.env.DEV && !isSupabaseConfigured

const COLUMNS = 'id,slug,name,category,description,price,compare_at_price,material,images,available_sizes,stock_quantity'

function toProduct(row) {
  const images = (Array.isArray(row.images) ? row.images : [])
    .filter(i => typeof i === 'string' && i)
    .map(i => (/^https?:\/\//.test(i) ? i : publicImageUrl(i)))
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    description: row.description,
    material: row.material,
    price: row.price,
    old: row.compare_at_price > row.price ? row.compare_at_price : null,
    images,
    image: images[0] || '',
    sizes: [...(row.available_sizes || [])].sort((a, b) => a - b),
    stock: row.stock_quantity,
  }
}

// Drop characters that are wildcards or syntax in a PostgREST filter.
const cleanSearch = q => (q || '').replace(/[%_*\\"(),]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80)

async function select(params, { signal, count } = {}) {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured')
  return rest.get('/products', {
    params: { select: COLUMNS, is_active: 'eq.true', ...params },
    headers: count ? { Prefer: 'count=exact' } : {},
    signal,
  })
}

/** @returns {Promise<{ items: object[], total: number }>} */
export async function listProducts({ q, category, price, sort, page = 1 } = {}, signal) {
  const term = cleanSearch(q)
  const band = PRICE_BANDS[price] || {}
  const offset = (page - 1) * PAGE_SIZE

  if (isDemo) {
    const { demoRows } = await import('../data/products')
    const rows = demoRows.filter(p =>
      (!category || p.category === category) &&
      p.price >= (band.min ?? 0) && p.price <= (band.max ?? Infinity) &&
      `${p.name}\n${p.category}`.toLowerCase().includes(term.toLowerCase()))
    if (sort === 'price-asc') rows.sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') rows.sort((a, b) => b.price - a.price)
    return { items: rows.slice(offset, offset + PAGE_SIZE).map(toProduct), total: rows.length }
  }

  const params = { order: (SORTS[sort] || SORTS.popular).order, limit: PAGE_SIZE, offset }
  if (category) params.category = `eq.${category}`
  const range = [band.min && `price.gte.${band.min}`, band.max && `price.lte.${band.max}`].filter(Boolean)
  if (range.length) params.and = `(${range.join(',')})`
  if (term) params.or = `(name.ilike."*${term}*",category.ilike."*${term}*")`

  try {
    const { data, headers } = await select(params, { signal, count: true })
    return { items: data.map(toProduct), total: Number(headers['content-range']?.split('/')[1]) || data.length }
  } catch (e) {
    // PostgREST answers 416 when the page is past the last row.
    if (e.response?.status !== 416) throw e
    return { items: [], total: Number(e.response.headers['content-range']?.split('/')[1]) || 0 }
  }
}

export async function listFeatured(limit = 4) {
  if (isDemo) {
    const { demoRows } = await import('../data/products')
    return demoRows.filter(p => p.is_featured).slice(0, limit).map(toProduct)
  }
  const { data } = await select({ is_featured: 'eq.true', order: SORTS.popular.order, limit })
  return data.map(toProduct)
}

/** @returns {Promise<object|null>} null when the product does not exist or is inactive */
export async function getProduct(slug, signal) {
  if (isDemo) {
    const { demoRows } = await import('../data/products')
    const row = demoRows.find(p => p.slug === slug)
    return row ? toProduct(row) : null
  }
  const { data } = await select({ slug: `eq.${slug}`, limit: 1 }, { signal })
  return data[0] ? toProduct(data[0]) : null
}

/** Current price, sizes and stock for the products in the bag. */
export async function getProductsByIds(ids) {
  const { data } = await select({ id: `in.(${ids.join(',')})` })
  return data.map(toProduct)
}

export async function listRelated(product, signal, limit = 4) {
  if (isDemo) {
    const { demoRows } = await import('../data/products')
    return demoRows.filter(p => p.category === product.category && p.id !== product.id).slice(0, limit).map(toProduct)
  }
  const { data } = await select(
    { category: `eq.${product.category}`, id: `neq.${product.id}`, order: SORTS.popular.order, limit }, { signal })
  return data.map(toProduct)
}
