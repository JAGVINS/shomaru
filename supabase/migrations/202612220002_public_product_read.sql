-- SHOMARU Phase 3: let anonymous shoppers read active products.
-- The Phase 2 policy called is_shomaru_admin(), which anon may not execute, so
-- every anonymous product query failed with "permission denied for function".
-- Admins still see inactive products through "Admins manage products".
drop policy if exists "Public reads active products" on public.products;
create policy "Public reads active products" on public.products
  for select to anon, authenticated using (is_active);
