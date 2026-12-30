-- Start50: domains, provisioning jobs, audit trail and site history.
-- Additive only: no existing table, column or row is changed.
-- Run once in the Supabase SQL editor.

create table if not exists public.domains (
  id                  uuid primary key default gen_random_uuid(),
  name                text not null unique,                 -- lowercase, e.g. "olivetable.com"
  site_id             uuid references public.sites(id) on delete set null,
  user_id             uuid references auth.users(id) on delete set null,
  order_id            text references public.orders(id) on delete set null,
  source              text not null default 'registered',   -- registered (bought through Start50) | connected (customer's own)
  provider            text,                                 -- registrar adapter id, e.g. "namecom"; null when connected
  status              text not null default 'pending',      -- pending | registering | configuring | active | action_needed | failed | expired | released
  registrant          jsonb,                                -- the legal owner's contact details, as the customer gave them
  registered_at       timestamptz,
  expires_at          timestamptz,
  price_cents         integer,                              -- what the customer paid for the current term (USD cents)
  renewal_price_cents integer,                              -- the yearly price the customer was shown
  provider_ref        jsonb not null default '{}'::jsonb,   -- the registrar's own order and item ids
  host_state          jsonb not null default '{}'::jsonb,   -- attach / verification / HTTPS state at the hosting provider
  verification        jsonb not null default '{}'::jsonb,   -- registrant email confirmation required by registry rules
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index if not exists domains_site_idx on public.domains(site_id);
create index if not exists domains_user_idx on public.domains(user_id);
create index if not exists domains_expiry_idx on public.domains(expires_at);

-- One row per step of getting a domain working. A step can be retried safely: its
-- idempotency_key is unique, so the same step can never be queued or charged twice.
create table if not exists public.provisioning_jobs (
  id               uuid primary key default gen_random_uuid(),
  domain_id        uuid not null references public.domains(id) on delete cascade,
  step             text not null,                           -- register | records | attach | verify | renew | refund
  status           text not null default 'queued',          -- queued | running | done | failed | dead
  idempotency_key  text not null unique,
  attempts         integer not null default 0,
  run_after        timestamptz not null default now(),
  locked_until     timestamptz,
  last_error       text,
  result           jsonb,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index if not exists provisioning_jobs_due_idx on public.provisioning_jobs(status, run_after);
create index if not exists provisioning_jobs_domain_idx on public.provisioning_jobs(domain_id);

-- Who did what to which domain or site, and when. Written by the server only.
create table if not exists public.audit_events (
  id       bigint generated always as identity primary key,
  at       timestamptz not null default now(),
  actor    text not null,                                   -- "system", "customer:<user id>", "admin:<email>"
  action   text not null,                                   -- e.g. "domain.registered", "domain.auth_code_issued"
  subject  text not null,                                   -- e.g. "domain:olivetable.com"
  detail   jsonb not null default '{}'::jsonb
);
create index if not exists audit_events_subject_idx on public.audit_events(subject, at desc);

-- A copy of a site each time its owner publishes, so a publish can be undone.
create table if not exists public.site_versions (
  id          uuid primary key default gen_random_uuid(),
  site_id     uuid not null references public.sites(id) on delete cascade,
  created_at  timestamptz not null default now(),
  reason      text not null default 'publish',
  data        jsonb not null
);
create index if not exists site_versions_site_idx on public.site_versions(site_id, created_at desc);

alter table public.domains           enable row level security;
alter table public.provisioning_jobs enable row level security;
alter table public.audit_events      enable row level security;
alter table public.site_versions     enable row level security;

-- A signed-in customer may read their own domains and their own site history. Everything
-- else, and every write, goes through the server with the service role.
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'domains' and policyname = 'domains_select_own') then
    create policy domains_select_own on public.domains for select using (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'site_versions' and policyname = 'site_versions_select_own') then
    create policy site_versions_select_own on public.site_versions for select
      using (exists (select 1 from public.sites s where s.id = site_id and s.user_id = auth.uid()));
  end if;
end $$;

grant all on public.domains, public.provisioning_jobs, public.audit_events, public.site_versions to service_role;
grant select on public.domains, public.site_versions to authenticated;
