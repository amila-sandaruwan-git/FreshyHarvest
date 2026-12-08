-- File: supabase/migrations/20261204_orders_system.sql
-- Purpose: SQL migration: 20261204_orders_system.sql.
-- What this code does: SQL schema/migration commands for database setup/updates.

﻿-- Orders system: orders, order_items, order_status_history
-- Adds order_id/link to notifications for order-related alerts.

create extension if not exists pgcrypto;

-- ORDERS ---------------------------------------------------------------------
create table if not exists public.orders (
  id                uuid primary key default gen_random_uuid(),
  buyer_id          uuid not null references public.profiles(id) on delete cascade,
  farmer_id         uuid not null references public.profiles(id) on delete cascade,

  delivery_address  jsonb not null,
  address_verified boolean not null default false,

  payment_method    text not null check (payment_method in ('cash_on_delivery', 'card')),
  payment_status    text not null default 'pending'
                    check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  payment_reference text,
  paid_at           timestamptz,

  subtotal          numeric(12,2) not null default 0,
  delivery_fee      numeric(12,2) not null default 0,
  total             numeric(12,2) not null default 0,

  status            text not null default 'placed'
                    check (status in (
                      'placed', 'confirmed', 'packed',
                      'out_for_delivery', 'delivered', 'cancelled'
                    )),
  current_location  text,
  status_note       text,
  cancelled_reason  text,

  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists idx_orders_buyer_created on public.orders (buyer_id, created_at desc);
create index if not exists idx_orders_farmer_created on public.orders (farmer_id, created_at desc);
create index if not exists idx_orders_status on public.orders (status);

-- ORDER ITEMS ----------------------------------------------------------------
create table if not exists public.order_items (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  product_id  uuid references public.products(id) on delete set null,
  name        text not null,
  unit        text not null default 'kg',
  unit_price  numeric(12,2) not null,
  quantity    numeric(12,3) not null,
  line_total  numeric(12,2) not null,
  image       text
);

create index if not exists idx_order_items_order on public.order_items (order_id);

-- STATUS HISTORY / ROADMAP ---------------------------------------------------
create table if not exists public.order_status_history (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references public.orders(id) on delete cascade,
  status     text not null check (status in (
               'placed', 'confirmed', 'packed',
               'out_for_delivery', 'delivered', 'cancelled'
             )),
  note       text,
  location   text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_order_status_history_order_created
  on public.order_status_history (order_id, created_at asc);

-- NOTIFICATIONS: link order --------------------------------------------------
alter table public.notifications
  add column if not exists order_id uuid references public.orders(id) on delete cascade,
  add column if not exists link text;

create index if not exists idx_notifications_order on public.notifications (order_id);

-- updated_at trigger ---------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as 
begin
  new.updated_at = now();
  return new;
end;
;

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

-- RLS ------------------------------------------------------------------------
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;

-- Orders: buyer can read own, farmer can read own, either can create as buyer/farmer appropriately.
drop policy if exists "orders_select_own" on public.orders;
create policy "orders_select_own" on public.orders
for select using (auth.uid() = buyer_id or auth.uid() = farmer_id);

drop policy if exists "orders_insert_buyer" on public.orders;
create policy "orders_insert_buyer" on public.orders
for insert with check (auth.uid() = buyer_id);

drop policy if exists "orders_update_parties" on public.orders;
create policy "orders_update_parties" on public.orders
for update using (auth.uid() = buyer_id or auth.uid() = farmer_id)
with check (auth.uid() = buyer_id or auth.uid() = farmer_id);

-- Order items: visible to buyer/farmer of the order.
drop policy if exists "order_items_select_own" on public.order_items;
create policy "order_items_select_own" on public.order_items
for select using (
  exists (
    select 1 from public.orders o
    where o.id = order_id and (o.buyer_id = auth.uid() or o.farmer_id = auth.uid())
  )
);

drop policy if exists "order_items_insert_buyer" on public.order_items;
create policy "order_items_insert_buyer" on public.order_items
for insert with check (
  exists (
    select 1 from public.orders o
    where o.id = order_id and o.buyer_id = auth.uid()
  )
);

-- History: visible to buyer/farmer, insertable by buyer/farmer of order.
drop policy if exists "order_history_select_own" on public.order_status_history;
create policy "order_history_select_own" on public.order_status_history
for select using (
  exists (
    select 1 from public.orders o
    where o.id = order_id and (o.buyer_id = auth.uid() or o.farmer_id = auth.uid())
  )
);

drop policy if exists "order_history_insert_parties" on public.order_status_history;
create policy "order_history_insert_parties" on public.order_status_history
for insert with check (
  exists (
    select 1 from public.orders o
    where o.id = order_id and (o.buyer_id = auth.uid() or o.farmer_id = auth.uid())
  )
);

-- Notifications: allow users to read/update/delete own (common pattern). 
-- Insert is often done server-side; allow authenticated insert targeting any user for system notifications
-- if your project uses stricter policies, adjust accordingly.
drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own" on public.notifications
for select using (auth.uid() = user_id);

drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own" on public.notifications
for update using (auth.uid() = user_id);

drop policy if exists "notifications_delete_own" on public.notifications;
create policy "notifications_delete_own" on public.notifications
for delete using (auth.uid() = user_id);

drop policy if exists "notifications_insert_authenticated" on public.notifications;
create policy "notifications_insert_authenticated" on public.notifications
for insert with check (auth.uid() is not null);
