-- DEVELOPMENT SAMPLE DATA. Do not run against the production project.
-- Names, prices and stock are invented; photos are Unsplash stand-ins, not
-- SHOMARU products. Material is left blank because none has been verified.
-- Prices are whole rupees. "images" holds absolute URLs, or object paths inside
-- the product-images storage bucket.
insert into public.products
  (name, slug, category, description, price, compare_at_price, images, available_sizes, stock_quantity, is_active, is_featured, popularity)
select name, slug, category, 'Development sample product. Replace with verified product details before launch.',
  price, compare_at_price,
  case when photo is null then '[]'::jsonb
       else jsonb_build_array('https://images.unsplash.com/photo-' || photo || '?auto=format&fit=crop&w=900&q=80') end,
  sizes, stock, true, featured, popularity
from (values
  ('Classic Oxford',   'classic-oxford',   'Oxford Shoes',   2999, 3599, '1614253429340-98120bd6d753', '{6,7,8,9,10}'::int[], 24, true,  98),
  ('Horsebit Loafer',  'horsebit-loafer',  'Loafers',        2699, null, '1616406432452-07bc5938759d', '{6,7,8,9,10}',        18, true,  91),
  ('Dress Boot',       'dress-boot',       'Chelsea Boots',  3499, 3999, '1608256246200-53e635b5b65f', '{7,8,9,10}',          12, true,  87),
  ('Punched Derby',    'punched-derby',    'Derby Shoes',    3199, null, '1614252235316-8c857d38b5f4', '{6,7,8,9,10}',        20, true,  84),
  ('Double Monk',      'double-monk',      'Formal Shoes',   3799, 4299, '1533867617858-e7b97e060509', '{7,8,9,10,11}',       9,  false, 73),
  ('Weekend Chukka',   'weekend-chukka',   'Casual Shoes',   2499, null, '1449505278894-297fdb3edbc1', '{6,7,8,9}',           3,  false, 70),
  ('Evening Oxford',   'evening-oxford',   'Oxford Shoes',   3399, null, '1614253429340-98120bd6d753', '{7,8,9,10}',          15, false, 61),
  ('City Loafer',      'city-loafer',      'Loafers',        2399, 2799, '1616406432452-07bc5938759d', '{6,7,8,9}',           0,  false, 58),
  ('Heritage Derby',   'heritage-derby',   'Derby Shoes',    3299, null, '1614252235316-8c857d38b5f4', '{7,8,9,10}',          11, false, 52),
  ('Office Monk',      'office-monk',      'Formal Shoes',   2899, null, '1533867617858-e7b97e060509', '{6,7,8,9,10}',        16, false, 47),
  ('Desert Chukka',    'desert-chukka',    'Casual Shoes',   2199, null, '1449505278894-297fdb3edbc1', '{6,7,8,9,10}',        22, false, 41),
  ('Chelsea Boot',     'chelsea-boot',     'Chelsea Boots',  3699, null, null,                         '{7,8,9,10}',          8,  false, 36),
  ('Travel Loafer',    'travel-loafer',    'Loafers',        2299, null, '1616406432452-07bc5938759d', '{7,8,9}',             14, false, 29),
  ('Plain Derby',      'plain-derby',      'Derby Shoes',    2599, null, '1614252235316-8c857d38b5f4', '{6,7,8,9,10}',        19, false, 22)
) as s(name, slug, category, price, compare_at_price, photo, sizes, stock, featured, popularity)
on conflict (slug) do nothing;
