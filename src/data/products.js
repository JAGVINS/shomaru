// Demo catalogue: used only by `npm run dev` when Supabase is not configured.
// Rows match the public.products table. Photos are Unsplash stand-ins.
const row = (n, name, slug, category, price, compare_at_price, photo, available_sizes, stock_quantity) => ({
  id: `demo-${n}`, name, slug, category, price, compare_at_price, available_sizes, stock_quantity,
  description: 'Demo product shown for development only.',
  material: '',
  images: [`https://images.unsplash.com/photo-${photo}?auto=format&fit=crop&w=900&q=80`],
  is_featured: n <= 4,
  popularity: 100 - n,
})

export const demoRows = [
  row(1, 'Classic Oxford', 'classic-oxford', 'Oxford Shoes', 2999, 3599, '1614253429340-98120bd6d753', [6, 7, 8, 9, 10], 24),
  row(2, 'Horsebit Loafer', 'horsebit-loafer', 'Loafers', 2699, null, '1616406432452-07bc5938759d', [6, 7, 8, 9, 10], 18),
  row(3, 'Dress Boot', 'dress-boot', 'Chelsea Boots', 3499, 3999, '1608256246200-53e635b5b65f', [7, 8, 9, 10], 12),
  row(4, 'Punched Derby', 'punched-derby', 'Derby Shoes', 3199, null, '1614252235316-8c857d38b5f4', [6, 7, 8, 9, 10], 20),
  row(5, 'Double Monk', 'double-monk', 'Formal Shoes', 3799, 4299, '1533867617858-e7b97e060509', [7, 8, 9, 10, 11], 9),
  row(6, 'Weekend Chukka', 'weekend-chukka', 'Casual Shoes', 2499, null, '1449505278894-297fdb3edbc1', [6, 7, 8, 9], 3),
]
