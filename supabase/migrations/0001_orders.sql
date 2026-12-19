-- Start50 — order persistence schema (Stage 5a)
-- Runs on Supabase (Postgres). Apply via the Supabase SQL editor or `supabase db push`.
--
-- Design notes:
--  * Orders are looked up from the emailed link by `access_token` (a secret UUID),
--    never by guessable id alone. All reads/writes go through server actions using
--    the service-role key, so Row Level Security stays "deny all" to the public
--    anon key — the browser never talks to these tables directly.
--  * Money is stored in minor units (integer cents, USD) to avoid float drift.
--  * No real card data is ever stored here. Payment state is a status only.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- customers
-- ---------------------------------------------------------------------------
create table if not exists customers (
  id          uuid primary key default gen_random_uuid(),
  email       text not null,
  name        text not null,
  company     text,
  phone       text,
  created_at  timestamptz not null default now()
);
create index if not exists customers_email_idx on customers (lower(email));

-- ---------------------------------------------------------------------------
-- orders
--   id: human-facing reference, e.g. "ST-FDLZHS62" (generated app-side)
--   access_token: the secret in the emailed portal link
--   status: mirrors lib/catalog/order-states.ts (ORDER_STATES)
-- ---------------------------------------------------------------------------
create table if not exists orders (
  id             text primary key,
  access_token   uuid not null default gen_random_uuid(),
  customer_id    uuid not null references customers (id) on delete restrict,
  status         text not null default 'payment_pending',
  currency       text not null default 'USD',
  -- amounts in integer cents
  subtotal       integer not null default 0,
  tax            integer not null default 0,
  total          integer not null default 0,
  due_today      integer not null default 0,
  recurring      jsonb not null default '[]'::jsonb,   -- [{name, amount, cadence}]
  payment_ref    text,                                  -- sandbox/PayNow/Stripe reference
  payment_method text,                                  -- 'sandbox' | 'paynow' | 'stripe' | ...
  attribution    jsonb not null default '{}'::jsonb,    -- utm/source capture
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create unique index if not exists orders_access_token_idx on orders (access_token);
create index if not exists orders_customer_idx on orders (customer_id);

-- ---------------------------------------------------------------------------
-- order_items
-- ---------------------------------------------------------------------------
create table if not exists order_items (
  id                uuid primary key default gen_random_uuid(),
  order_id          text not null references orders (id) on delete cascade,
  product_id        text not null,
  slug              text not null,
  category          text,
  name              text not null,
  package_id        text,
  package_name      text,
  price             integer not null default 0,         -- cents
  cadence           text not null default 'one_time',   -- 'one_time' | 'monthly' | 'yearly'
  delivery_estimate text,
  is_kit            boolean not null default false,
  add_ons           jsonb not null default '[]'::jsonb, -- [{name, price, cadence}]
  config            jsonb not null default '{}'::jsonb, -- the configurator answers
  created_at        timestamptz not null default now()
);
create index if not exists order_items_order_idx on order_items (order_id);

-- ---------------------------------------------------------------------------
-- order_events — the lifecycle timeline shown in the portal
-- ---------------------------------------------------------------------------
create table if not exists order_events (
  id          uuid primary key default gen_random_uuid(),
  order_id    text not null references orders (id) on delete cascade,
  state       text not null,            -- an ORDER_STATES key
  note        text,
  created_at  timestamptz not null default now()
);
create index if not exists order_events_order_idx on order_events (order_id, created_at);

-- ---------------------------------------------------------------------------
-- change_requests — the customer's "add a feature / request a change" asks
-- ---------------------------------------------------------------------------
create table if not exists change_requests (
  id          uuid primary key default gen_random_uuid(),
  order_id    text not null references orders (id) on delete cascade,
  message     text not null,
  status      text not null default 'open',   -- 'open' | 'quoted' | 'accepted' | 'done' | 'declined'
  created_at  timestamptz not null default now()
);
create index if not exists change_requests_order_idx on change_requests (order_id, created_at);

-- ---------------------------------------------------------------------------
-- keep updated_at fresh on orders
-- ---------------------------------------------------------------------------
create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists orders_set_updated_at on orders;
create trigger orders_set_updated_at
  before update on orders
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security: lock everything to the service role only.
-- The app reads/writes exclusively via server actions with the service-role key,
-- which bypasses RLS. The public anon key gets nothing.
-- ---------------------------------------------------------------------------
alter table customers       enable row level security;
alter table orders          enable row level security;
alter table order_items     enable row level security;
alter table order_events    enable row level security;
alter table change_requests enable row level security;
-- (No policies created => anon/authenticated roles are denied by default.)
