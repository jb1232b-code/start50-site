-- Start50 schema — orders + sites. Run in the Supabase SQL editor.
-- Each row stores the full object as a JSON blob plus columns we query on.
-- Writes happen server-side with the service role (bypasses RLS);
-- reads are RLS-scoped to the signed-in user.

create table if not exists public.orders (
  id         text primary key,
  user_id    uuid references auth.users(id) on delete set null,
  email      text,
  state      text not null default 'queued',
  sandbox    boolean not null default true,
  data       jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.sites (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references auth.users(id) on delete set null,
  email         text,
  order_id      text references public.orders(id) on delete set null,
  business_name text,
  skin          text,
  status        text not null default 'draft',
  data          jsonb not null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists orders_user_id_idx on public.orders(user_id);
create index if not exists orders_email_idx on public.orders(email);
create index if not exists sites_user_id_idx on public.sites(user_id);
create index if not exists sites_email_idx on public.sites(email);

alter table public.orders enable row level security;
alter table public.sites  enable row level security;

-- A signed-in user can read only their own rows. Inserts/updates are server-side via service role.
drop policy if exists orders_select_own on public.orders;
create policy orders_select_own on public.orders
  for select using (auth.uid() = user_id);

drop policy if exists sites_select_own on public.sites;
create policy sites_select_own on public.sites
  for select using (auth.uid() = user_id);

-- Grants (new tables don't always inherit them; the secret key writes as service_role).
grant all on public.orders to anon, authenticated, service_role;
grant all on public.sites  to anon, authenticated, service_role;
