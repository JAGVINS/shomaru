import axios from 'axios'

const url = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '')
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()

export const isSupabaseConfigured = Boolean(url && anonKey)

// Auto-generated Supabase REST API. RLS decides what the public key can read.
export const rest = axios.create({
  baseURL: `${url}/rest/v1`,
  timeout: 10000,
  headers: { apikey: anonKey },
})

export const publicImageUrl = path =>
  `${url}/storage/v1/object/public/product-images/${path.split('/').map(encodeURIComponent).join('/')}`
