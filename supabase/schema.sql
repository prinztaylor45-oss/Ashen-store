-- ============================================================
-- ASHEN — Ready-to-wear Store Schema (Supabase/Postgres)
-- ============================================================
create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- PROFILES
-- ------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ------------------------------------------------------------
-- PRODUCTS
-- ------------------------------------------------------------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in ('shirt', 'trousers', 'hat', 'accessory')),
  price numeric(10,2) not null check (price >= 0),
  description text,
  active boolean not null default true,
  featured boolean not null default false,  -- highlight on the homepage
  created_at timestamptz not null default now()
);

-- Multiple photos per product, for an editorial/lookbook feel
create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- VARIANTS (color + size + stock)
-- ------------------------------------------------------------
create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  color text not null,
  color_hex text,
  size text not null,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  sku text unique,
  created_at timestamptz not null default now(),
  unique (product_id, color, size)
);

-- ------------------------------------------------------------
-- ORDERS (full payment up front — no deposit/balance split)
-- ------------------------------------------------------------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete restrict,
  status text not null default 'pending_payment'
    check (status in (
      'pending_payment', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'
    )),
  fulfillment_method text not null check (fulfillment_method in ('pickup', 'delivery')),
  delivery_address text,
  contact_phone text not null,
  total_amount numeric(10,2) not null check (total_amount >= 0),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id) on delete restrict,
  quantity integer not null default 1 check (quantity > 0),
  unit_price numeric(10,2) not null check (unit_price >= 0),
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- PAYMENTS (single full payment via Lonestar MoMo)
-- ------------------------------------------------------------
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  amount numeric(10,2) not null check (amount > 0),
  provider text not null default 'lonestar_momo',
  provider_reference text,
  phone_number text not null,
  status text not null default 'pending'
    check (status in ('pending', 'successful', 'failed')),
  created_at timestamptz not null default now(),
  confirmed_at timestamptz
);

-- ------------------------------------------------------------
-- Indexes
-- ------------------------------------------------------------
create index idx_images_product on public.product_images(product_id);
create index idx_variants_product on public.product_variants(product_id);
create index idx_order_items_order on public.order_items(order_id);
create index idx_payments_order on public.payments(order_id);
create index idx_orders_customer on public.orders(customer_id);
create index idx_orders_status on public.orders(status);

create function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute procedure public.set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;

create function public.is_admin()
returns boolean as $$
  select coalesce(
    (select is_admin from public.profiles where id = auth.uid()),
    false
  );
$$ language sql security definer stable;

create policy "profiles_select_own_or_admin" on public.profiles
  for select using (auth.uid() = id or public.is_admin());
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

create policy "products_public_read" on public.products
  for select using (active = true or public.is_admin());
create policy "products_admin_insert" on public.products
  for insert with check (public.is_admin());
create policy "products_admin_update" on public.products
  for update using (public.is_admin());
create policy "products_admin_delete" on public.products
  for delete using (public.is_admin());

create policy "images_public_read" on public.product_images
  for select using (true);
create policy "images_admin_insert" on public.product_images
  for insert with check (public.is_admin());
create policy "images_admin_delete" on public.product_images
  for delete using (public.is_admin());

create policy "variants_public_read" on public.product_variants
  for select using (true);
create policy "variants_admin_insert" on public.product_variants
  for insert with check (public.is_admin());
create policy "variants_admin_update" on public.product_variants
  for update using (public.is_admin());
create policy "variants_admin_delete" on public.product_variants
  for delete using (public.is_admin());

create policy "orders_select_own_or_admin" on public.orders
  for select using (auth.uid() = customer_id or public.is_admin());
create policy "orders_insert_own" on public.orders
  for insert with check (auth.uid() = customer_id);
create policy "orders_update_own_or_admin" on public.orders
  for update using (auth.uid() = customer_id or public.is_admin());

create policy "order_items_select" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.customer_id = auth.uid() or public.is_admin())
    )
  );
create policy "order_items_insert" on public.order_items
  for insert with check (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.customer_id = auth.uid()
    )
  );

create policy "payments_select" on public.payments
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.customer_id = auth.uid() or public.is_admin())
    )
  );
create policy "payments_admin_insert" on public.payments
  for insert with check (public.is_admin());
create policy "payments_admin_update" on public.payments
  for update using (public.is_admin());

-- ============================================================
-- STORAGE
-- ============================================================
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "product_images_public_read" on storage.objects
  for select using (bucket_id = 'product-images');
create policy "product_images_admin_write" on storage.objects
  for insert with check (bucket_id = 'product-images' and public.is_admin());
