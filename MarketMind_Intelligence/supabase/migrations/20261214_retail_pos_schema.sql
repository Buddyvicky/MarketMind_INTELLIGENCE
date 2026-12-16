-- Starter schema for a real multi-tenant POS ingestion backend.
-- Apply only after configuring Supabase Auth and tenant membership policies.
create table if not exists public.retail_workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.retail_sales_lines (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.retail_workspaces(id) on delete cascade,
  transaction_id text,
  sold_at date not null,
  shop_name text not null,
  zone text,
  product_name text not null,
  category text,
  units_sold numeric(14,3) not null check (units_sold >= 0),
  unit_price numeric(14,2) not null check (unit_price >= 0),
  discount numeric(14,2) not null default 0,
  returns numeric(14,2) not null default 0,
  cost_of_goods numeric(14,2) not null default 0,
  stock_on_hand numeric(14,3),
  area_sqft numeric(14,2),
  source text not null default 'pos_csv',
  external_line_id text,
  created_at timestamptz not null default now(),
  unique(workspace_id, source, external_line_id)
);
create index if not exists retail_sales_workspace_date_idx on public.retail_sales_lines(workspace_id, sold_at);
create index if not exists retail_sales_workspace_shop_idx on public.retail_sales_lines(workspace_id, shop_name);
create index if not exists retail_sales_workspace_product_idx on public.retail_sales_lines(workspace_id, product_name);
-- Before production: enable RLS and add policies tied to authenticated workspace membership.
