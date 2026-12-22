-- Start50 — reusable image library (AI + stock), decoupled from sites.
--
-- Why: AI images cost real money per generation (Higgsfield API, ~$0.013–0.094/image).
-- We generate a subject ONCE, store the bytes in our own Storage bucket, and reuse it
-- for every future site that needs the same subject — so credits are spent once, never
-- again. Images intentionally OUTLIVE the preview/site that created them: when an unpaid
-- preview expires (48h), its site row is removed but its images stay here, reusable.
--
-- Apply via the Supabase SQL editor or `supabase db push`.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- image_assets — one row per stored image, indexed for reuse lookups.
--   subject_key: the NORMALIZED subject (lowercased, de-duplicated, sorted words),
--     the primary reuse key. Two slots asking for the same subject share one asset.
--   aspect: landscape | portrait | square — matched alongside subject so a hero
--     (landscape) never reuses a portrait.
--   source: 'higgsfield' | 'pexels' | 'pixabay' | 'unsplash'
--   storage_path/public_url: where the bytes live in the 'site-images' bucket.
-- ---------------------------------------------------------------------------
create table if not exists image_assets (
  id             uuid primary key default gen_random_uuid(),
  subject_key    text not null,
  query_original text not null,
  tags           text[] not null default '{}',
  industry       text,
  role           text,                                  -- hero | service | detail | about | gallery (page-role, per manifest)
  market         text,                                  -- SG | IN | US | TH | ID | GL (manifest market profile)
  aspect         text not null default 'landscape',
  width          integer,
  height         integer,
  source         text not null,
  model          text,                                  -- e.g. 'muse-image-2.0' for AI; null for stock
  storage_path   text not null,
  public_url     text not null,
  cost_usd       numeric(10,5) not null default 0,
  times_reused   integer not null default 0,
  created_at     timestamptz not null default now(),
  last_used_at   timestamptz
);

-- Primary reuse lookup: a given subject + aspect. A partial-unique index would be too
-- strict (we tolerate a few variants per subject), so this is a plain btree for fast reads.
create index if not exists image_assets_subject_idx on image_assets (subject_key, aspect);
create index if not exists image_assets_role_idx    on image_assets (industry, role, aspect);
create index if not exists image_assets_tags_idx    on image_assets using gin (tags);

-- ---------------------------------------------------------------------------
-- Storage bucket for the image bytes we own (public read, service-role write).
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('site-images', 'site-images', true)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- RLS: the app reads/writes exclusively via server actions with the service-role
-- key (which bypasses RLS), matching the orders schema. Public anon gets nothing.
-- ---------------------------------------------------------------------------
alter table image_assets enable row level security;
-- (No policies => anon/authenticated roles denied by default.)
