export const CATEGORIES = ['Formal Shoes', 'Oxford Shoes', 'Derby Shoes', 'Loafers', 'Casual Shoes', 'Chelsea Boots']

export const PRICE_BANDS = {
  'under-2500': { label: 'Under ₹2,500', max: 2499 },
  '2500-3499': { label: '₹2,500 – ₹3,499', min: 2500, max: 3499 },
  'from-3500': { label: '₹3,500 and above', min: 3500 },
}

export const SORTS = {
  popular: { label: 'Most popular', order: 'popularity.desc,id.asc' },
  'price-asc': { label: 'Price: Low to High', order: 'price.asc,id.asc' },
  'price-desc': { label: 'Price: High to Low', order: 'price.desc,id.asc' },
}

export const PAGE_SIZE = 12
export const MAX_QTY = 8

export const formatPrice = n => `₹${n.toLocaleString('en-IN')}`
