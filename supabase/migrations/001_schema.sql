-- Megaworld Residences Full-Stack Schema, RLS Policies, and Atomic RPCs
-- Execute 001_schema.sql -> 002_seed.sql -> 003_storage_realtime.sql in Supabase SQL Editor.

create extension if not exists pgcrypto;

-- 1. User Profiles & Role Helper
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  email text not null default '',
  mobile text not null default '',
  role text not null default 'buyer' check (role in ('buyer', 'agent', 'admin')),
  preferred_location text not null default '',
  property_purpose text not null default '',
  interests text[] not null default '{}',
  wants_updates boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role in ('admin', 'agent')
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  raw_interests jsonb := meta->'interests';
  parsed_interests text[] := '{}';
begin
  if raw_interests is not null and jsonb_typeof(raw_interests) = 'array' then
    select coalesce(array_agg(elem::text), '{}')
    into parsed_interests
    from jsonb_array_elements_text(raw_interests) as elem;
  end if;

  insert into public.profiles (
    id,
    first_name,
    last_name,
    email,
    mobile,
    role,
    preferred_location,
    property_purpose,
    interests,
    wants_updates
  ) values (
    new.id,
    coalesce(meta->>'first_name', 'Valued'),
    coalesce(meta->>'last_name', 'Client'),
    coalesce(new.email, ''),
    coalesce(meta->>'mobile', ''),
    'buyer',
    coalesce(meta->>'preferred_location', ''),
    coalesce(meta->>'property_purpose', ''),
    parsed_interests,
    coalesce((meta->>'wants_updates')::boolean, false)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.prevent_client_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and coalesce(current_setting('request.jwt.claim.role', true), '') = 'authenticated' then
    raise exception 'Role changes require server or SQL administrator privileges';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_profile_role on public.profiles;
create trigger guard_profile_role
  before update on public.profiles
  for each row execute function public.prevent_client_role_escalation();

-- 2. Townships, Properties & Real Per-Property Inventory
create table if not exists public.townships (
  slug text primary key,
  name text not null,
  location text not null,
  region text not null check (region in ('Metro Manila', 'Luzon', 'Visayas', 'Mindanao')),
  subtitle text not null,
  description text not null,
  address text not null,
  community_type text not null,
  lifestyle_tag text not null,
  residences_count text not null,
  image text not null,
  dashboard_image text not null,
  bento_image text not null,
  hero_image text not null,
  about_text text not null,
  collection jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.properties (
  slug text primary key,
  township_slug text not null references public.townships(slug) on delete restrict,
  name text not null,
  location text not null,
  city_tag text not null,
  developer text not null,
  type text not null check (type in ('Condominium', 'House & Lot', 'Commercial')),
  status text not null check (status in ('Pre-selling', 'Ready for Occupancy', 'Newly Launched')),
  badge text not null,
  units_range text not null,
  area_range text not null,
  highlight text not null,
  starting_price text not null,
  starting_price_value numeric(12, 2) not null check (starting_price_value > 0),
  description text not null,
  overview_paragraphs text[] not null default '{}',
  location_summary text not null,
  image text not null,
  catalog_image text not null,
  hero_image text not null,
  summary_image text not null,
  amenities jsonb not null default '[]'::jsonb,
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.units (
  id uuid primary key default gen_random_uuid(),
  property_slug text not null references public.properties(slug) on delete cascade,
  unit_code text not null,
  section_label text not null,
  unit_type text not null,
  area_sqm numeric(8, 2) not null check (area_sqm > 0),
  price_numeric numeric(14, 2) not null check (price_numeric > 0),
  orientation text not null,
  status text not null default 'Available' check (status in ('Available', 'Reserved', 'Sold')),
  created_at timestamptz not null default now(),
  unique (property_slug, unit_code)
);

create index if not exists idx_units_property_section on public.units (property_slug, section_label, unit_code);
create index if not exists idx_properties_township on public.properties (township_slug);

-- 3. Saved Favorites, Viewing Requests, Reservations, Payments & Support Chat
create table if not exists public.saved_properties (
  user_id uuid not null references auth.users(id) on delete cascade,
  property_slug text not null references public.properties(slug) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, property_slug)
);

create table if not exists public.viewing_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  property_slug text not null references public.properties(slug) on delete cascade,
  preferred_date date not null,
  preferred_time text not null,
  notes text not null default '',
  status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Completed', 'Cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  reference_no text not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  property_slug text not null references public.properties(slug) on delete restrict,
  unit_id uuid not null references public.units(id) on delete restrict,
  first_name text not null,
  last_name text not null,
  email text not null,
  mobile text not null,
  address text not null default '',
  preferred_date date not null,
  preferred_time text not null,
  payment_option text not null check (payment_option in ('Cash', 'Bank Financing', 'Installment')),
  reservation_fee numeric(14, 2) not null default 100000,
  unit_price numeric(14, 2) not null check (unit_price > 0),
  status text not null default 'Pending Verification' check (status in ('Pending Verification', 'Confirmed', 'Cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists idx_reservations_user on public.reservations (user_id, created_at desc);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  reference_no text not null unique,
  reservation_id uuid not null references public.reservations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  method text not null check (method in ('Bank Transfer', 'Cheque', 'Cash')),
  amount numeric(14, 2) not null check (amount > 0),
  proof_path text,
  status text not null default 'Pending Verification' check (status in ('Pending Verification', 'Verified', 'Rejected')),
  admin_notes text,
  submitted_at timestamptz not null default now(),
  verified_at timestamptz
);

create index if not exists idx_payments_reservation on public.payments (reservation_id, submitted_at desc);
create index if not exists idx_payments_user on public.payments (user_id, submitted_at desc);

create table if not exists public.support_threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  reservation_id uuid references public.reservations(id) on delete set null,
  property_slug text references public.properties(slug) on delete set null,
  subject text not null default 'Property Consultation',
  status text not null default 'Open' check (status in ('Open', 'Resolved')),
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_id)
);

create table if not exists public.support_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.support_threads(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  sender_role text not null check (sender_role in ('buyer', 'agent')),
  sender_name text not null,
  body text not null,
  attachment_path text,
  attachment_name text,
  attachment_size text,
  created_at timestamptz not null default now()
);

create index if not exists idx_support_messages_thread on public.support_messages (thread_id, created_at asc);

-- 4. Row-Level Security
alter table public.profiles enable row level security;
alter table public.townships enable row level security;
alter table public.properties enable row level security;
alter table public.units enable row level security;
alter table public.saved_properties enable row level security;
alter table public.viewing_requests enable row level security;
alter table public.reservations enable row level security;
alter table public.payments enable row level security;
alter table public.support_threads enable row level security;
alter table public.support_messages enable row level security;

-- Public catalog read + staff write
drop policy if exists "Public read townships" on public.townships;
create policy "Public read townships" on public.townships for select using (true);
drop policy if exists "Staff manage townships" on public.townships;
create policy "Staff manage townships" on public.townships for all using (public.is_staff()) with check (public.is_staff());

drop policy if exists "Public read properties" on public.properties;
create policy "Public read properties" on public.properties for select using (true);
drop policy if exists "Staff manage properties" on public.properties;
create policy "Staff manage properties" on public.properties for all using (public.is_staff()) with check (public.is_staff());

drop policy if exists "Public read units" on public.units;
create policy "Public read units" on public.units for select using (true);
drop policy if exists "Staff manage units" on public.units;
create policy "Staff manage units" on public.units for all using (public.is_staff()) with check (public.is_staff());

-- Profiles
drop policy if exists "Users read own profile or staff" on public.profiles;
create policy "Users read own profile or staff" on public.profiles
  for select using (id = auth.uid() or public.is_staff());
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles
  for update using (id = auth.uid() or public.is_staff())
  with check (id = auth.uid() or public.is_staff());

-- Saved properties
drop policy if exists "Users manage own saved" on public.saved_properties;
create policy "Users manage own saved" on public.saved_properties
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Viewing requests
drop policy if exists "Users read own viewings or staff" on public.viewing_requests;
create policy "Users read own viewings or staff" on public.viewing_requests
  for select using (user_id = auth.uid() or public.is_staff());
drop policy if exists "Users create own viewings" on public.viewing_requests;
create policy "Users create own viewings" on public.viewing_requests
  for insert with check (user_id = auth.uid());
drop policy if exists "Users or staff update viewings" on public.viewing_requests;
create policy "Users or staff update viewings" on public.viewing_requests
  for update using (user_id = auth.uid() or public.is_staff())
  with check (user_id = auth.uid() or public.is_staff());

-- Reservations
drop policy if exists "Users read own reservations or staff" on public.reservations;
create policy "Users read own reservations or staff" on public.reservations
  for select using (user_id = auth.uid() or public.is_staff());
drop policy if exists "Staff update reservations" on public.reservations;
create policy "Staff update reservations" on public.reservations
  for update using (public.is_staff()) with check (public.is_staff());

-- Payments
drop policy if exists "Users read own payments or staff" on public.payments;
create policy "Users read own payments or staff" on public.payments
  for select using (user_id = auth.uid() or public.is_staff());
drop policy if exists "Users insert own payments" on public.payments;
create policy "Users insert own payments" on public.payments
  for insert with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.reservations r
      where r.id = reservation_id and r.user_id = auth.uid() and r.status <> 'Cancelled'
    )
  );
drop policy if exists "Staff update payments" on public.payments;
create policy "Staff update payments" on public.payments
  for update using (public.is_staff()) with check (public.is_staff());

-- Support threads & messages
drop policy if exists "Users read own threads or staff" on public.support_threads;
create policy "Users read own threads or staff" on public.support_threads
  for select using (user_id = auth.uid() or public.is_staff());
drop policy if exists "Users insert own threads" on public.support_threads;
create policy "Users insert own threads" on public.support_threads
  for insert with check (user_id = auth.uid() or public.is_staff());
drop policy if exists "Users or staff update threads" on public.support_threads;
create policy "Users or staff update threads" on public.support_threads
  for update using (user_id = auth.uid() or public.is_staff())
  with check (user_id = auth.uid() or public.is_staff());

drop policy if exists "Users read thread messages or staff" on public.support_messages;
create policy "Users read thread messages or staff" on public.support_messages
  for select using (
    public.is_staff()
    or exists (
      select 1 from public.support_threads t
      where t.id = thread_id and t.user_id = auth.uid()
    )
  );
drop policy if exists "Users or staff insert messages" on public.support_messages;
create policy "Users or staff insert messages" on public.support_messages
  for insert with check (
    sender_id = auth.uid()
    and (
      (sender_role = 'agent' and public.is_staff())
      or (
        sender_role = 'buyer'
        and exists (
          select 1 from public.support_threads t
          where t.id = thread_id and t.user_id = auth.uid()
        )
      )
    )
  );

-- 5. Atomic Booking & Payment Verification RPCs
create or replace function public.create_reservation_atomic(
  p_property_slug text,
  p_unit_id uuid,
  p_first_name text,
  p_last_name text,
  p_email text,
  p_mobile text,
  p_address text,
  p_preferred_date date,
  p_preferred_time text,
  p_payment_option text
)
returns table (id uuid, reference_no text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_unit public.units%rowtype;
  v_ref text;
  v_res_id uuid;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  if p_payment_option not in ('Cash', 'Bank Financing', 'Installment') then
    raise exception 'Invalid payment option';
  end if;

  select * into v_unit
  from public.units u
  where u.id = p_unit_id
    and u.property_slug = p_property_slug
  for update;

  if not found then
    raise exception 'Selected unit not found for this property';
  end if;

  if v_unit.status <> 'Available' then
    raise exception 'Unit % is already %', v_unit.unit_code, v_unit.status;
  end if;

  update public.units
  set status = 'Reserved'
  where public.units.id = v_unit.id;

  v_ref := 'MW-' || to_char(now(), 'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.reservations (
    reference_no,
    user_id,
    property_slug,
    unit_id,
    first_name,
    last_name,
    email,
    mobile,
    address,
    preferred_date,
    preferred_time,
    payment_option,
    reservation_fee,
    unit_price,
    status
  ) values (
    v_ref,
    v_uid,
    p_property_slug,
    v_unit.id,
    trim(p_first_name),
    trim(p_last_name),
    trim(p_email),
    trim(p_mobile),
    coalesce(trim(p_address), ''),
    p_preferred_date,
    p_preferred_time,
    p_payment_option,
    100000,
    v_unit.price_numeric,
    'Pending Verification'
  )
  returning public.reservations.id, public.reservations.reference_no
  into v_res_id, v_ref;

  return query select v_res_id, v_ref;
end;
$$;

create or replace function public.cancel_reservation_atomic(
  p_reservation_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_res public.reservations%rowtype;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select * into v_res
  from public.reservations r
  where r.id = p_reservation_id
  for update;

  if not found then
    raise exception 'Reservation not found';
  end if;

  if v_res.user_id <> v_uid and not public.is_staff() then
    raise exception 'Unauthorized to cancel this reservation';
  end if;

  if exists (
    select 1 from public.payments p
    where p.reservation_id = v_res.id and p.status = 'Verified'
  ) and not public.is_staff() then
    raise exception 'Verified reservations can only be cancelled by an administrator';
  end if;

  update public.reservations
  set status = 'Cancelled'
  where id = v_res.id;

  update public.units
  set status = 'Available'
  where id = v_res.unit_id
    and status = 'Reserved';
end;
$$;

create or replace function public.review_payment_atomic(
  p_payment_id uuid,
  p_decision text,
  p_notes text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pay public.payments%rowtype;
  v_res public.reservations%rowtype;
begin
  if not public.is_staff() then
    raise exception 'Staff privileges required';
  end if;

  if p_decision not in ('Verified', 'Rejected') then
    raise exception 'Decision must be Verified or Rejected';
  end if;

  select * into v_pay
  from public.payments p
  where p.id = p_payment_id
  for update;

  if not found then
    raise exception 'Payment record not found';
  end if;

  update public.payments
  set status = p_decision,
      admin_notes = nullif(trim(coalesce(p_notes, '')), ''),
      verified_at = case when p_decision = 'Verified' then now() else null end
  where id = v_pay.id;

  if p_decision = 'Verified' then
    select * into v_res
    from public.reservations r
    where r.id = v_pay.reservation_id
    for update;

    if found then
      update public.reservations
      set status = 'Confirmed'
      where id = v_res.id;

      update public.units
      set status = 'Sold'
      where id = v_res.unit_id;
    end if;
  end if;
end;
$$;
