-- MarketMind AI starter schema.
-- IMPORTANT: This is a schema foundation, not a complete production RLS policy set.
-- Apply only after reviewing your workspace membership and authorization model.

create extension if not exists pgcrypto;

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'viewer' check (role in ('owner','admin','analyst','viewer')),
  created_at timestamptz not null default now(),
  primary key (workspace_id,user_id)
);

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  channel text not null,
  currency char(3) not null default 'INR',
  created_at timestamptz not null default now()
);

create table if not exists public.campaign_daily_metrics (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  metric_date date not null,
  spend numeric(14,2) not null default 0 check (spend >= 0),
  impressions bigint not null default 0 check (impressions >= 0),
  clicks bigint not null default 0 check (clicks >= 0),
  conversions numeric(14,2) not null default 0 check (conversions >= 0),
  revenue numeric(14,2) not null default 0 check (revenue >= 0),
  reach bigint check (reach is null or reach >= 0),
  created_at timestamptz not null default now(),
  unique (campaign_id,metric_date)
);

create table if not exists public.imports (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  file_name text not null,
  status text not null default 'pending' check (status in ('pending','completed','failed')),
  total_rows integer not null default 0,
  failed_rows integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.ai_insights (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  campaign_id uuid references public.campaigns(id) on delete set null,
  insight_type text not null,
  content jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_campaigns_workspace on public.campaigns(workspace_id);
create index if not exists idx_metrics_campaign_date on public.campaign_daily_metrics(campaign_id,metric_date);
create index if not exists idx_imports_workspace on public.imports(workspace_id,created_at desc);
create index if not exists idx_insights_workspace on public.ai_insights(workspace_id,created_at desc);

-- Enable RLS. Add reviewed policies before enabling customer access.
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.campaigns enable row level security;
alter table public.campaign_daily_metrics enable row level security;
alter table public.imports enable row level security;
alter table public.ai_insights enable row level security;

-- SECURITY TODO:
-- Add SELECT/INSERT/UPDATE/DELETE policies using authenticated workspace membership.
-- Do not deploy this schema for customer data until those policies are written and tested.
-- Avoid recursive membership policies; use a carefully reviewed SECURITY DEFINER helper
-- with a fixed search_path if needed. Restrict function execution privileges.
