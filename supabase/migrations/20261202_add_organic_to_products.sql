-- File: supabase/migrations/20261202_add_organic_to_products.sql
-- Purpose: SQL migration: 20261202_add_organic_to_products.sql.
-- What this code does: SQL schema/migration commands for database setup/updates.

-- Add organic flag to products
-- Run this in Supabase SQL editor / migration pipeline.

alter table public.products
  add column if not exists organic boolean not null default false;

-- Optional: speed up organic-only filtering
create index if not exists idx_products_organic_active
  on public.products (organic)
  where organic = true and status = 'active';

comment on column public.products.organic is
  'True when produce is grown without synthetic pesticides or chemical fertilizers.';