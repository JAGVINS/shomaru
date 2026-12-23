-- SHOMARU Phase 2: core schema and access policies.
-- Apply with: supabase db push (after linking a Supabase project).
create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  category text not null,
  price integer not null check (price >= 0),
  compare_at_price integer check (compare_at_price is null or compare_at_price >= price),
  material text not null default '',
  images jsonb not null default '[]'::jsonb check (jsonb_typeof(images) = 'array'),
  available_sizes integer[] not null default '{}',
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_active boolean not null default false,
  is_featured boolean not null default false,
  popularity integer not null default 0 check (popularity >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_active_category_idx on public.products(category) where is_active;
create index if not exists products_featured_idx on public.products(is_featured, popularity desc) where is_active;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  address text not null default '',
  city text not null default '',
  state text not null default '',
  pincode text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Admin status is held in a non-user-writable table. Only trusted server-side
-- tooling/service role should change membership.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create or replace function public.is_shomaru_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admin_users where user_id = (select auth.uid()));
$$;
revoke all on function public.is_shomaru_admin() from public;
grant execute on function public.is_shomaru_admin() to authenticated;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address jsonb not null check (jsonb_typeof(shipping_address) = 'object'),
  subtotal integer not null check (subtotal >= 0),
  shipping_charge integer not null default 0 check (shipping_charge >= 0),
  discount integer not null default 0 check (discount >= 0),
  total_amount integer not null check (total_amount >= 0),
  payment_method text not null check (payment_method in ('cod','upi','razorpay')),
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','failed','refunded')),
  order_status text not null default 'pending' check (order_status in ('pending','confirmed','processing','shipped','delivered','cancelled','payment_failed')),
  idempotency_key text not null unique,
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_user_created_idx on public.orders(user_id, created_at desc);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_price integer not null check (product_price >= 0),
  selected_size integer not null,
  quantity integer not null check (quantity between 1 and 20),
  subtotal integer not null check (subtotal >= 0),
  created_at timestamptz not null default now()
);
create index if not exists order_items_order_idx on public.order_items(order_id);

alter table public.products enable row level security;
alter table public.profiles enable row level security;
alter table public.admin_users enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy "Public reads active products" on public.products for select to anon, authenticated using (is_active or public.is_shomaru_admin());
create policy "Admins manage products" on public.products for all to authenticated using (public.is_shomaru_admin()) with check (public.is_shomaru_admin());
create policy "Users read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()) or public.is_shomaru_admin());
create policy "Users update own profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "Users create own profile" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "Admins read admin membership" on public.admin_users for select to authenticated using (public.is_shomaru_admin());
create policy "Customers read own orders" on public.orders for select to authenticated using (user_id = (select auth.uid()) or public.is_shomaru_admin());
create policy "Admins update orders" on public.orders for update to authenticated using (public.is_shomaru_admin()) with check (public.is_shomaru_admin());
create policy "Admins read order items" on public.order_items for select to authenticated using (public.is_shomaru_admin());
create policy "Customers read own order items" on public.order_items for select to authenticated using (exists(select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())));
-- No client insert/update policies for orders/order_items: Edge Functions using
-- the service role must validate prices, sizes, stock and payment state.

grant select on public.products to anon, authenticated;
grant insert, update on public.products to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, update on public.orders to authenticated;
grant select on public.order_items to authenticated;

-- Public read-only product image bucket; upload/delete policies are admin-only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images','product-images',true,8388608,array['image/webp','image/avif','image/jpeg','image/png'])
on conflict (id) do nothing;
create policy "Anyone reads product images" on storage.objects for select to anon, authenticated using (bucket_id = 'product-images');
create policy "Admins upload product images" on storage.objects for insert to authenticated with check (bucket_id = 'product-images' and public.is_shomaru_admin());
create policy "Admins update product images" on storage.objects for update to authenticated using (bucket_id = 'product-images' and public.is_shomaru_admin()) with check (bucket_id = 'product-images' and public.is_shomaru_admin());
create policy "Admins delete product images" on storage.objects for delete to authenticated using (bucket_id = 'product-images' and public.is_shomaru_admin());
