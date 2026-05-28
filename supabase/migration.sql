-- AgriAuct: SAFE non-destructive migration
-- Run in Supabase SQL Editor. Does NOT drop tables or delete data.
-- Verified against project: ovgipomfonzbcxuindpd (new-schema listings/bids + empty users)

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- users (required before listings — FK listings_seller_id_fkey)
-- ---------------------------------------------------------------------------
create table if not exists public.users (
  id text primary key,
  name text not null,
  email text not null,
  role text not null check (role in ('farmer', 'vendor')),
  created_at timestamptz not null default now()
);

-- Unique email (ignore if already exists)
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'users_email_key' and conrelid = 'public.users'::regclass
  ) then
    alter table public.users add constraint users_email_key unique (email);
  end if;
exception when duplicate_object then null;
end $$;

-- ---------------------------------------------------------------------------
-- listings — add only missing columns (new API schema)
-- ---------------------------------------------------------------------------
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  crop_type text not null,
  quantity numeric not null,
  base_price numeric not null,
  current_price numeric not null,
  image_url text not null default '',
  seller_id text not null,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

alter table public.listings add column if not exists title text;
alter table public.listings add column if not exists description text default '';
alter table public.listings add column if not exists crop_type text;
alter table public.listings add column if not exists quantity numeric;
alter table public.listings add column if not exists base_price numeric;
alter table public.listings add column if not exists current_price numeric;
alter table public.listings add column if not exists image_url text default '';
alter table public.listings add column if not exists seller_id text;
alter table public.listings add column if not exists status text default 'active';
alter table public.listings add column if not exists created_at timestamptz default now();
alter table public.listings add column if not exists expires_at timestamptz;

-- Legacy column backfill (only if old columns still exist from an earlier schema)
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'listings' and column_name = 'crop_name'
  ) then
    update public.listings set title = coalesce(title, crop_name) where title is null;
    update public.listings set crop_type = coalesce(crop_type, category) where crop_type is null;
    update public.listings set base_price = coalesce(base_price, starting_price) where base_price is null;
    update public.listings set current_price = coalesce(current_price, current_highest_bid) where current_price is null;
    update public.listings set expires_at = coalesce(expires_at, end_time) where expires_at is null;
    update public.listings set seller_id = coalesce(seller_id, farmer_id) where seller_id is null;
    update public.listings set description = coalesce(description, '') where description is null;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- bids
-- ---------------------------------------------------------------------------
create table if not exists public.bids (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null,
  bidder_id text not null,
  amount numeric not null,
  created_at timestamptz not null default now()
);

alter table public.bids add column if not exists listing_id uuid;
alter table public.bids add column if not exists bidder_id text;
alter table public.bids add column if not exists amount numeric;
alter table public.bids add column if not exists created_at timestamptz default now();

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'bids' and column_name = 'vendor_id'
  ) then
    update public.bids set bidder_id = coalesce(bidder_id, vendor_id) where bidder_id is null;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Foreign keys (add only if missing)
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'listings_seller_id_fkey'
  ) then
    alter table public.listings
      add constraint listings_seller_id_fkey
      foreign key (seller_id) references public.users (id) on delete cascade;
  end if;
exception when others then
  raise notice 'listings_seller_id_fkey: %', sqlerrm;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'bids_listing_id_fkey'
  ) then
    alter table public.bids
      add constraint bids_listing_id_fkey
      foreign key (listing_id) references public.listings (id) on delete cascade;
  end if;
exception when others then
  raise notice 'bids_listing_id_fkey: %', sqlerrm;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'bids_bidder_id_fkey'
  ) then
    alter table public.bids
      add constraint bids_bidder_id_fkey
      foreign key (bidder_id) references public.users (id) on delete cascade;
  end if;
exception when others then
  raise notice 'bids_bidder_id_fkey: %', sqlerrm;
end $$;

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------
create index if not exists listings_status_idx on public.listings (status);
create index if not exists listings_seller_id_idx on public.listings (seller_id);
create index if not exists listings_expires_at_idx on public.listings (expires_at);
create index if not exists bids_listing_id_idx on public.bids (listing_id);
create index if not exists bids_bidder_id_idx on public.bids (bidder_id);
create index if not exists bids_created_at_idx on public.bids (created_at desc);

-- ---------------------------------------------------------------------------
-- RLS: ensure anon client can read/write during demo (matches original setup)
-- ---------------------------------------------------------------------------
alter table public.users disable row level security;
alter table public.listings disable row level security;
alter table public.bids disable row level security;

-- ---------------------------------------------------------------------------
-- Realtime (idempotent — skip if already in publication)
-- ---------------------------------------------------------------------------
alter table public.listings replica identity full;
alter table public.bids replica identity full;

do $$
begin
  alter publication supabase_realtime add table public.listings;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.bids;
exception when duplicate_object then null;
end $$;
