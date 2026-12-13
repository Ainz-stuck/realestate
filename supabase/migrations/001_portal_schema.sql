-- Megaworld Residences Portal Schema (Run in Supabase SQL Editor for hjoskfaheqgerukhbhoq)
-- Idempotent migration with Row-Level Security (RLS) scoped strictly to auth.uid()

create extension if not exists "pgcrypto";

-- 1. User Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  email text not null default '',
  mobile text not null default '',
  address text not null default '',
  preferred_location text not null default '',
  interests text[] not null default '{}',
  updated_at timestamptz not null default now()
);

-- 2. Saved Properties (Shortlist)
create table if not exists public.saved_properties (
  user_id uuid not null references auth.users (id) on delete cascade,
  property_slug text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, property_slug)
);

-- 3. Scheduled Viewings
create table if not exists public.scheduled_viewings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  property_slug text not null,
  visit_date text not null,
  visit_time text not null,
  visit_mode text not null check (visit_mode in ('In-Person', 'Virtual Tour')),
  notes text not null default '',
  status text not null default 'Scheduled',
  created_at timestamptz not null default now()
);

-- 4. Reservations
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  reference_no text not null unique,
  property_slug text not null,
  unit_id text not null,
  unit_label text not null,
  area_sqm integer not null default 0,
  unit_price numeric not null default 0,
  reservation_fee numeric not null default 100000,
  payment_option text not null default 'Cash',
  financing_config jsonb not null default '{}'::jsonb,
  buyer_snapshot jsonb not null default '{}'::jsonb,
  preferred_date text not null default '',
  preferred_time text not null default '',
  status text not null default 'Pending Verification',
  created_at timestamptz not null default now()
);

-- 5. Payments
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  reservation_ref text not null,
  reference_no text not null unique,
  property_slug text not null,
  unit_id text not null,
  method text not null check (method in ('Bank Transfer', 'Cheque', 'Cash')),
  amount numeric not null check (amount > 0),
  financing_snapshot jsonb not null default '{}'::jsonb,
  status text not null default 'Pending Verification',
  submitted_date text not null,
  created_at timestamptz not null default now()
);

-- 6. Support Messages
create table if not exists public.support_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  property_slug text not null,
  unit_id text not null default '',
  sender text not null check (sender in ('buyer', 'agent')),
  sender_name text not null,
  role_label text not null,
  body text not null,
  attachment_name text,
  attachment_size text,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_scheduled_viewings_user on public.scheduled_viewings (user_id, created_at desc);
create index if not exists idx_reservations_user on public.reservations (user_id, created_at desc);
create index if not exists idx_payments_user on public.payments (user_id, created_at desc);
create index if not exists idx_support_messages_user on public.support_messages (user_id, created_at asc);

-- Enable RLS
alter table public.profiles enable row level security;
alter table public.saved_properties enable row level security;
alter table public.scheduled_viewings enable row level security;
alter table public.reservations enable row level security;
alter table public.payments enable row level security;
alter table public.support_messages enable row level security;

-- Policies (drop-if-exists for idempotency)
drop policy if exists "profiles_own_all" on public.profiles;
create policy "profiles_own_all" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "saved_properties_own_all" on public.saved_properties;
create policy "saved_properties_own_all" on public.saved_properties
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "scheduled_viewings_own_all" on public.scheduled_viewings;
create policy "scheduled_viewings_own_all" on public.scheduled_viewings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "reservations_own_all" on public.reservations;
create policy "reservations_own_all" on public.reservations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "payments_own_all" on public.payments;
create policy "payments_own_all" on public.payments
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "support_messages_own_all" on public.support_messages;
create policy "support_messages_own_all" on public.support_messages
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Auto-create profile row on new auth.users signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, first_name, last_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'first_name', ''),
    coalesce(new.raw_user_meta_data->>'last_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
