create table if not exists public.crm_integrations (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  provider text not null,
  status text not null default 'connected' check (status in ('connected', 'disconnected', 'error')),
  encrypted_credentials text not null default '',
  config_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  unique (org_id, provider)
);

create index if not exists idx_crm_integrations_org on public.crm_integrations(org_id);
alter table public.crm_integrations enable row level security;
drop policy if exists crm_integrations_service_role on public.crm_integrations;
create policy crm_integrations_service_role on public.crm_integrations for all to service_role using (true) with check (true);
