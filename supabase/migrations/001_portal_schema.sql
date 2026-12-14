-- Baseline Schema, RBAC RLS, Atomic RPCs, Realtime, and Storage for Megaworld Portal
-- Matches live Supabase project hjoskfaheqgerukhbhoq. Run before 003_seed_catalog.sql.

-- =============================================================================
-- 1. Tables
-- =============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  email text not null default '',
  mobile text not null default '',
  address text not null default '',
  role text not null default 'buyer' check (role in ('buyer', 'agent', 'admin')),
  is_active boolean not null default true,
  preferred_location text not null default '',
  property_purpose text not null default '',
  interests text[] not null default '{}',
  wants_updates boolean not null default false,
  agent_title text not null default 'Property Specialist',
  agent_phone text not null default '+63 (02) 8888-6342',
  agent_office text not null default '36th St. cor. 11th Ave., Uptown Bonifacio, Taguig City',
  agent_hours text not null default 'Mon - Sat · 8:00 AM - 6:00 PM',
  agent_avatar_url text not null default '/assets/5d49efcfedc90095.png',
  agent_online boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.townships (
  slug text primary key,
  name text not null,
  location text not null,
  region text not null check (region in ('Metro Manila', 'Luzon', 'Visayas', 'Mindanao')),
  subtitle text not null,
  description text not null,
  address text not null,
  community_type text not null,
  lifestyle_tag text not null default 'Live · Work · Play · Learn',
  residences_count text not null,
  image text not null,
  dashboard_image text not null,
  bento_image text not null,
  hero_image text not null,
  about_text text not null,
  collection jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.properties (
  slug text primary key,
  name text not null,
  location text not null,
  city_tag text not null,
  township_slug text not null references public.townships (slug) on delete restrict,
  developer text not null,
  type text not null check (type in ('Condominium', 'House & Lot', 'Commercial')),
  status text not null check (status in ('Pre-selling', 'Ready for Occupancy', 'Newly Launched')),
  badge text not null,
  units_range text not null,
  area_range text not null,
  highlight text not null,
  starting_price text not null,
  starting_price_value numeric not null,
  description text not null,
  overview_paragraphs text[] not null default '{}',
  location_summary text not null,
  image text not null,
  catalog_image text not null,
  hero_image text not null,
  summary_image text not null,
  amenities jsonb not null default '[]'::jsonb,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  sort_order integer not null default 100,
  default_agent_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.units (
  id uuid primary key default gen_random_uuid(),
  property_slug text not null references public.properties (slug) on delete cascade,
  unit_code text not null,
  section_label text not null,
  unit_type text not null,
  area_sqm numeric not null,
  price_numeric numeric not null,
  orientation text not null,
  status text not null default 'Available' check (status in ('Available', 'Reserved', 'Sold')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (property_slug, unit_code)
);

create table if not exists public.saved_properties (
  user_id uuid not null references auth.users (id) on delete cascade,
  property_slug text not null references public.properties (slug) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, property_slug)
);

create table if not exists public.viewing_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  property_slug text not null references public.properties (slug) on delete cascade,
  preferred_date date not null,
  preferred_time text not null,
  visit_mode text not null default 'In-Person' check (visit_mode in ('In-Person', 'Virtual Tour')),
  notes text not null default '',
  status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Completed', 'Cancelled')),
  assigned_agent_id uuid references public.profiles (id) on delete set null,
  admin_notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  reference_no text not null unique,
  user_id uuid not null references auth.users (id) on delete cascade,
  property_slug text not null references public.properties (slug) on delete restrict,
  unit_id uuid not null references public.units (id) on delete restrict,
  first_name text not null,
  last_name text not null,
  email text not null,
  mobile text not null,
  address text not null default '',
  preferred_date date not null,
  preferred_time text not null,
  payment_option text not null check (payment_option in ('Cash', 'Bank Financing', 'Installment')),
  reservation_fee numeric not null default 100000,
  unit_price numeric not null,
  status text not null default 'Pending Verification' check (status in ('Pending Verification', 'Confirmed', 'Cancelled')),
  assigned_agent_id uuid references public.profiles (id) on delete set null,
  admin_notes text not null default '',
  financing_config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  reference_no text not null unique,
  reservation_id uuid not null references public.reservations (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  method text not null check (method in ('Bank Transfer', 'Cheque', 'Cash')),
  amount numeric not null check (amount > 0),
  proof_path text,
  status text not null default 'Pending Verification' check (status in ('Pending Verification', 'Verified', 'Rejected')),
  admin_notes text,
  submitted_at timestamptz not null default now(),
  verified_at timestamptz,
  verified_by uuid references public.profiles (id) on delete set null
);

create table if not exists public.support_threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  reservation_id uuid references public.reservations (id) on delete set null,
  property_slug text references public.properties (slug) on delete set null,
  unit_code text not null default '',
  customer_name text not null default '',
  customer_email text not null default '',
  subject text not null default 'Property Consultation',
  status text not null default 'Open' check (status in ('Open', 'Resolved')),
  priority text not null default 'normal' check (priority in ('normal', 'high')),
  assigned_agent_id uuid references public.profiles (id) on delete set null,
  last_message_preview text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.support_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.support_threads (id) on delete cascade,
  sender_id uuid references auth.users (id) on delete set null,
  sender_role text not null check (sender_role in ('buyer', 'agent')),
  sender_name text not null,
  body text not null,
  attachment_path text,
  attachment_name text,
  attachment_size text,
  created_at timestamptz not null default now()
);

create table if not exists public.portal_settings (
  id text primary key default 'default',
  announcement_enabled boolean not null default false,
  announcement_text text not null default 'Schedule a private showroom tour with our Megaworld Premier specialists.',
  reservation_fee numeric not null default 100000,
  default_downpayment_pct integer not null default 20,
  default_term_years integer not null default 20,
  default_annual_rate_pct numeric not null default 5.0,
  featured_property_slugs text[] not null default array['the-albany', 'arcovia-palazzo', 'arden-botanical-village']::text[],
  featured_township_slugs text[] not null default array['eastwood-city', 'uptown-bonifacio', 'iloilo-business-park']::text[],
  support_greeting_text text not null default 'Thank you for reaching out. Your inquiry is now queued for a Megaworld Property Specialist who will reply here shortly.',
  updated_at timestamptz not null default now()
);

insert into public.portal_settings (id) values ('default') on conflict (id) do nothing;

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  actor_name text not null default '',
  actor_role text not null default 'admin',
  action text not null,
  entity_type text not null,
  entity_id text not null default '',
  summary text not null default '',
  created_at timestamptz not null default now()
);

-- Indexes covering foreign keys, RLS predicates, and sorted admin/buyer queries
create index if not exists profiles_staff_active_idx
  on public.profiles (role, first_name)
  where role in ('agent', 'admin') and is_active = true;

create index if not exists townships_published_sort_idx
  on public.townships (sort_order)
  where is_published = true;

create index if not exists properties_published_sort_idx
  on public.properties (sort_order)
  where is_published = true;
create index if not exists properties_township_slug_idx
  on public.properties (township_slug);
create index if not exists properties_default_agent_id_idx
  on public.properties (default_agent_id)
  where default_agent_id is not null;

create index if not exists saved_properties_property_slug_idx
  on public.saved_properties (property_slug);

create index if not exists viewing_requests_user_created_idx
  on public.viewing_requests (user_id, created_at desc);
create index if not exists viewing_requests_property_slug_idx
  on public.viewing_requests (property_slug);
create index if not exists viewing_requests_agent_date_idx
  on public.viewing_requests (assigned_agent_id, preferred_date);
create index if not exists viewing_requests_open_date_idx
  on public.viewing_requests (preferred_date)
  where status in ('Pending', 'Confirmed');

create index if not exists reservations_user_created_idx
  on public.reservations (user_id, created_at desc);
create index if not exists reservations_property_slug_idx
  on public.reservations (property_slug);
create index if not exists reservations_unit_id_idx
  on public.reservations (unit_id);
create index if not exists reservations_agent_created_idx
  on public.reservations (assigned_agent_id, created_at desc);
create index if not exists reservations_created_status_idx
  on public.reservations (created_at desc, status);
create index if not exists reservations_pending_idx
  on public.reservations (created_at)
  where status = 'Pending Verification';

create index if not exists payments_reservation_id_idx
  on public.payments (reservation_id);
create index if not exists payments_user_submitted_idx
  on public.payments (user_id, submitted_at desc);
create index if not exists payments_verified_by_idx
  on public.payments (verified_by)
  where verified_by is not null;
create index if not exists payments_submitted_status_idx
  on public.payments (submitted_at desc, status);
create index if not exists payments_pending_idx
  on public.payments (submitted_at)
  where status = 'Pending Verification';

create index if not exists support_threads_open_queue_idx
  on public.support_threads (assigned_agent_id, updated_at desc)
  where status = 'Open';
create index if not exists support_threads_updated_idx
  on public.support_threads (updated_at desc);
create index if not exists support_threads_property_slug_idx
  on public.support_threads (property_slug)
  where property_slug is not null;
create index if not exists support_threads_reservation_id_idx
  on public.support_threads (reservation_id)
  where reservation_id is not null;

create index if not exists support_messages_thread_created_idx
  on public.support_messages (thread_id, created_at asc);
create index if not exists support_messages_sender_id_idx
  on public.support_messages (sender_id)
  where sender_id is not null;

create index if not exists audit_logs_created_idx
  on public.audit_logs (created_at desc);
create index if not exists audit_logs_actor_id_idx
  on public.audit_logs (actor_id)
  where actor_id is not null;

-- =============================================================================
-- 2. RBAC Helpers, Triggers & Atomic RPCs
-- =============================================================================

create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path to ''
as $$
  select coalesce(
    (select p.role from public.profiles p where p.id = (select auth.uid()) and p.is_active = true limit 1),
    'buyer'
  );
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path to ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.is_active = true and p.role in ('admin', 'agent')
  );
$$;

create or replace function public.is_active_account()
returns boolean
language sql
stable
security definer
set search_path to ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.is_active = true
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path to ''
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
    id, first_name, last_name, email, mobile, role,
    preferred_location, property_purpose, interests, wants_updates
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
  ) on conflict (id) do nothing;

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
set search_path to ''
as $$
begin
  if coalesce(current_setting('request.jwt.claim.role', true), '') = 'authenticated'
     and public.current_user_role() <> 'admin' then
    if old.is_active = false then
      raise exception 'Disabled accounts cannot modify profile data';
    end if;
    if new.role is distinct from old.role then
      raise exception 'Role changes require administrator privileges';
    end if;
    if new.is_active is distinct from old.is_active then
      raise exception 'Account status changes require administrator privileges';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_escalation on public.profiles;
create trigger trg_prevent_role_escalation
  before update on public.profiles
  for each row execute function public.prevent_client_role_escalation();

create or replace function public.pick_available_support_agent(p_property_slug text)
returns uuid
language plpgsql
stable
security definer
set search_path to ''
as $$
declare
  v_agent_id uuid;
begin
  -- 1. Prefer the property's configured specialist if active and currently online
  if p_property_slug is not null and p_property_slug <> '' then
    select pr.default_agent_id
    into v_agent_id
    from public.properties pr
    join public.profiles p on p.id = pr.default_agent_id
    where pr.slug = p_property_slug
      and p.role = 'agent'
      and p.is_active = true
      and p.agent_online = true
    limit 1;

    if v_agent_id is not null then
      return v_agent_id;
    end if;
  end if;

  -- 2. Otherwise balance across active online agents with fewest Open threads
  select p.id
  into v_agent_id
  from public.profiles p
  left join public.support_threads t
    on t.assigned_agent_id = p.id
   and t.status = 'Open'
  where p.role = 'agent'
    and p.is_active = true
    and p.agent_online = true
  group by p.id, p.created_at
  order by count(t.id) asc, p.created_at asc, p.id asc
  limit 1;

  return v_agent_id;
end;
$$;

drop trigger if exists trg_guard_support_thread_update on public.support_threads;
drop function if exists public.guard_support_thread_update();

create or replace function public.route_and_guard_support_thread()
returns trigger
language plpgsql
security definer
set search_path to ''
as $$
declare
  v_current_online boolean;
begin
  if tg_op = 'UPDATE' then
    if not public.is_staff() then
      if new.assigned_agent_id is distinct from old.assigned_agent_id
        or new.priority is distinct from old.priority
        or new.user_id is distinct from old.user_id then
        raise exception 'Buyers cannot modify thread assignment or priority';
      end if;

      if new.assigned_agent_id is null then
        new.assigned_agent_id := public.pick_available_support_agent(new.property_slug);
      elsif old.status = 'Resolved' and new.status = 'Open' then
        select exists (
          select 1 from public.profiles p
          where p.id = new.assigned_agent_id
            and p.role = 'agent'
            and p.is_active = true
            and p.agent_online = true
        ) into v_current_online;

        if not v_current_online then
          new.assigned_agent_id := public.pick_available_support_agent(new.property_slug);
        end if;
      end if;
    end if;
    return new;
  end if;

  -- INSERT: enforce server-side routing when buyer opens a thread or no assignee was provided
  if not public.is_staff() or new.assigned_agent_id is null then
    new.assigned_agent_id := public.pick_available_support_agent(new.property_slug);
  end if;
  return new;
end;
$$;

drop trigger if exists trg_route_and_guard_support_thread on public.support_threads;
create trigger trg_route_and_guard_support_thread
  before insert or update on public.support_threads
  for each row execute function public.route_and_guard_support_thread();

create or replace function public.auto_assign_waiting_threads()
returns integer
language plpgsql
security definer
set search_path to ''
as $$
declare
  rec record;
  v_agent_id uuid;
  v_assigned integer := 0;
begin
  if coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role'
     and not public.is_staff() then
    raise exception 'Staff privileges required';
  end if;

  for rec in
    select id, property_slug
    from public.support_threads
    where status = 'Open'
      and assigned_agent_id is null
    order by updated_at asc
    for update skip locked
  loop
    v_agent_id := public.pick_available_support_agent(rec.property_slug);
    if v_agent_id is not null then
      update public.support_threads
      set assigned_agent_id = v_agent_id,
          updated_at = now()
      where id = rec.id;
      v_assigned := v_assigned + 1;
    end if;
  end loop;

  return v_assigned;
end;
$$;

create or replace function public.insert_thread_greeting()
returns trigger
language plpgsql
security definer
set search_path to ''
as $$
declare
  greeting text;
begin
  if new.sender_role <> 'buyer' or new.thread_id is null then
    return new;
  end if;
  if exists (
    select 1 from public.support_messages m
    where m.thread_id = new.thread_id and m.sender_role = 'agent'
  ) then
    return new;
  end if;

  select coalesce(
    (select ps.support_greeting_text from public.portal_settings ps where ps.id = 'default'),
    'Thank you for reaching out. Your inquiry is now queued for a Megaworld Property Specialist who will reply here shortly.'
  ) into greeting;

  insert into public.support_messages (
    thread_id, sender_id, sender_role, sender_name, body, created_at
  ) values (
    new.thread_id, null, 'agent', 'Megaworld Concierge', greeting, new.created_at + interval '1 millisecond'
  );
  return new;
end;
$$;

drop trigger if exists trg_support_message_greeting on public.support_messages;
create trigger trg_support_message_greeting
  after insert on public.support_messages
  for each row execute function public.insert_thread_greeting();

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
set search_path to ''
as $$
declare
  v_uid uuid := auth.uid();
  v_unit public.units%rowtype;
  v_ref text;
  v_res_id uuid;
  v_fee numeric;
  v_default_agent uuid;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;
  if not public.is_active_account() then
    raise exception 'Account is disabled or inactive';
  end if;
  if p_payment_option not in ('Cash', 'Bank Financing', 'Installment') then
    raise exception 'Invalid payment option';
  end if;

  select * into v_unit
  from public.units u
  where u.id = p_unit_id and u.property_slug = p_property_slug
  for update;

  if not found then
    raise exception 'Selected unit not found for this property';
  end if;
  if v_unit.status <> 'Available' then
    raise exception 'Unit % is already %', v_unit.unit_code, v_unit.status;
  end if;

  select coalesce((select ps.reservation_fee from public.portal_settings ps where ps.id = 'default'), 100000) into v_fee;
  select p.id into v_default_agent
  from public.properties pr
  join public.profiles p on p.id = pr.default_agent_id
  where pr.slug = p_property_slug
    and p.role = 'agent'
    and p.is_active = true
  limit 1;
  if v_default_agent is null then
    v_default_agent := public.pick_available_support_agent(p_property_slug);
  end if;

  update public.units set status = 'Reserved', updated_at = now() where public.units.id = v_unit.id;

  v_ref := 'MW-' || to_char(now(), 'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.reservations (
    reference_no, user_id, property_slug, unit_id, first_name, last_name,
    email, mobile, address, preferred_date, preferred_time, payment_option,
    reservation_fee, unit_price, assigned_agent_id, status
  ) values (
    v_ref, v_uid, p_property_slug, v_unit.id, trim(p_first_name), trim(p_last_name),
    trim(p_email), trim(p_mobile), coalesce(trim(p_address), ''), p_preferred_date,
    p_preferred_time, p_payment_option, v_fee, v_unit.price_numeric, v_default_agent, 'Pending Verification'
  ) returning public.reservations.id, public.reservations.reference_no into v_res_id, v_ref;

  return query select v_res_id, v_ref;
end;
$$;

create or replace function public.cancel_reservation_atomic(p_reservation_id uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $$
declare
  v_uid uuid := auth.uid();
  v_role text;
  v_res public.reservations%rowtype;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;
  v_role := public.current_user_role();

  select * into v_res from public.reservations r where r.id = p_reservation_id for update;
  if not found then
    raise exception 'Reservation not found';
  end if;

  if v_role = 'admin' then
    null;
  elsif v_role = 'agent' then
    if v_res.assigned_agent_id is distinct from v_uid then
      raise exception 'Agents can only cancel reservations assigned to them';
    end if;
  elsif v_res.user_id <> v_uid then
    raise exception 'Unauthorized to cancel this reservation';
  end if;

  if v_res.status = 'Cancelled' then
    return;
  end if;

  if exists (
    select 1 from public.payments p
    where p.reservation_id = v_res.id and p.status = 'Verified'
  ) and v_role <> 'admin' then
    raise exception 'Verified reservations can only be cancelled by an administrator';
  end if;

  update public.reservations set status = 'Cancelled' where id = v_res.id;
  update public.units set status = 'Available', updated_at = now()
  where id = v_res.unit_id
    and (status = 'Reserved' or (v_role = 'admin' and status = 'Sold'));
  update public.payments
  set status = 'Rejected',
      admin_notes = coalesce(nullif(admin_notes, ''), 'Reservation cancelled'),
      verified_at = null
  where reservation_id = v_res.id
    and status in ('Pending Verification', 'Verified');
end;
$$;

create or replace function public.cancel_viewing_atomic(p_viewing_id uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $$
declare
  v_uid uuid := auth.uid();
  v_view public.viewing_requests%rowtype;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;
  if not public.is_active_account() then
    raise exception 'Account is disabled or inactive';
  end if;

  select * into v_view from public.viewing_requests vr where vr.id = p_viewing_id for update;
  if not found then
    raise exception 'Viewing request not found';
  end if;

  if v_view.user_id <> v_uid and not public.is_staff() then
    raise exception 'Unauthorized to cancel this viewing';
  end if;
  if v_view.status = 'Cancelled' then
    return;
  end if;
  if v_view.status <> 'Pending' and not public.is_staff() then
    raise exception 'Only pending viewings can be cancelled directly';
  end if;

  update public.viewing_requests set status = 'Cancelled' where id = v_view.id;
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
set search_path to ''
as $$
declare
  v_pay public.payments%rowtype;
  v_res public.reservations%rowtype;
  v_unit public.units%rowtype;
begin
  if public.current_user_role() <> 'admin' then
    raise exception 'Admin privileges required';
  end if;
  if p_decision not in ('Verified', 'Rejected') then
    raise exception 'Decision must be Verified or Rejected';
  end if;

  select * into v_pay from public.payments p where p.id = p_payment_id for update;
  if not found then
    raise exception 'Payment record not found';
  end if;
  if v_pay.status <> 'Pending Verification' then
    raise exception 'Payment has already been reviewed (%)', v_pay.status;
  end if;

  if p_decision = 'Verified' then
    select * into v_res from public.reservations r where r.id = v_pay.reservation_id for update;
    if not found then
      raise exception 'Linked reservation not found';
    end if;
    if v_res.status = 'Cancelled' then
      raise exception 'Cannot verify payment for a cancelled reservation';
    end if;

    select * into v_unit from public.units u where u.id = v_res.unit_id for update;
    if not found then
      raise exception 'Linked unit not found';
    end if;

    if v_res.status = 'Pending Verification' then
      if v_unit.status <> 'Reserved' then
        raise exception 'Linked unit is no longer Reserved';
      end if;
      update public.reservations set status = 'Confirmed' where id = v_res.id;
      update public.units set status = 'Sold', updated_at = now() where id = v_res.unit_id;
    elsif v_unit.status not in ('Reserved', 'Sold') then
      raise exception 'Linked unit is no longer Reserved or Sold';
    elsif v_unit.status = 'Reserved' then
      update public.units set status = 'Sold', updated_at = now() where id = v_res.unit_id;
    end if;
  end if;

  update public.payments
  set status = p_decision,
      admin_notes = nullif(trim(coalesce(p_notes, '')), ''),
      verified_by = auth.uid(),
      verified_at = case when p_decision = 'Verified' then now() else null end
  where id = v_pay.id;
end;
$$;

create or replace function public.get_admin_inventory_summary()
returns table (
  property_slug text,
  property_name text,
  property_type text,
  total_units integer,
  available_units integer,
  reserved_units integer,
  sold_units integer,
  available_value numeric,
  committed_value numeric
)
language sql
stable
security definer
set search_path to ''
as $$
  select
    p.slug as property_slug,
    p.name as property_name,
    p.type as property_type,
    count(u.id)::integer as total_units,
    count(u.id) filter (where u.status = 'Available')::integer as available_units,
    count(u.id) filter (where u.status = 'Reserved')::integer as reserved_units,
    count(u.id) filter (where u.status = 'Sold')::integer as sold_units,
    coalesce(sum(u.price_numeric) filter (where u.status = 'Available'), 0) as available_value,
    coalesce(sum(u.price_numeric) filter (where u.status in ('Reserved', 'Sold')), 0) as committed_value
  from public.properties p
  left join public.units u on u.property_slug = p.slug
  group by p.slug, p.name, p.type, p.sort_order
  order by p.sort_order asc;
$$;

drop function if exists public.get_reservation_pipeline_total();

-- =============================================================================
-- 3. Grants & Row-Level Security
-- =============================================================================

grant usage on schema public to anon, authenticated, service_role;
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;

grant select on public.townships, public.properties, public.units, public.portal_settings to anon;
grant select, insert, update, delete on
  public.townships, public.properties, public.units, public.profiles,
  public.reservations, public.payments, public.viewing_requests,
  public.support_threads, public.support_messages, public.saved_properties,
  public.portal_settings
to authenticated;
grant select, insert on public.audit_logs to authenticated;

revoke all on function public.current_user_role() from public, anon;
revoke all on function public.is_staff() from public, anon;
revoke all on function public.is_active_account() from public, anon;
revoke all on function public.create_reservation_atomic(text, uuid, text, text, text, text, text, date, text, text) from public, anon;
revoke all on function public.cancel_reservation_atomic(uuid) from public, anon;
revoke all on function public.cancel_viewing_atomic(uuid) from public, anon;
revoke all on function public.review_payment_atomic(uuid, text, text) from public, anon;
revoke all on function public.pick_available_support_agent(text) from public, anon;
revoke all on function public.auto_assign_waiting_threads() from public, anon;
revoke all on function public.get_admin_inventory_summary() from public, anon, authenticated;

grant execute on function public.current_user_role() to authenticated, service_role;
grant execute on function public.is_staff() to authenticated, service_role;
grant execute on function public.is_active_account() to authenticated, service_role;
grant execute on function public.create_reservation_atomic(text, uuid, text, text, text, text, text, date, text, text) to authenticated, service_role;
grant execute on function public.cancel_reservation_atomic(uuid) to authenticated, service_role;
grant execute on function public.cancel_viewing_atomic(uuid) to authenticated, service_role;
grant execute on function public.review_payment_atomic(uuid, text, text) to authenticated, service_role;
grant execute on function public.pick_available_support_agent(text) to authenticated, service_role;
grant execute on function public.auto_assign_waiting_threads() to authenticated, service_role;
grant execute on function public.get_admin_inventory_summary() to service_role;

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
alter table public.portal_settings enable row level security;
alter table public.audit_logs enable row level security;

drop policy if exists profiles_select_rbac on public.profiles;
create policy profiles_select_rbac on public.profiles for select to authenticated
  using ((role = 'agent' and is_active = true) or (select auth.uid()) = id or (select public.is_staff()));
drop policy if exists profiles_update_rbac on public.profiles;
create policy profiles_update_rbac on public.profiles for update to authenticated
  using ((select public.current_user_role()) = 'admin' or ((select auth.uid()) = id and is_active = true))
  with check ((select public.current_user_role()) = 'admin' or ((select auth.uid()) = id and is_active = true and role = (select public.current_user_role())));

drop policy if exists townships_anon_read on public.townships;
create policy townships_anon_read on public.townships for select to anon using (is_published = true);
drop policy if exists townships_auth_read on public.townships;
create policy townships_auth_read on public.townships for select to authenticated using (is_published = true or (select public.is_staff()));
drop policy if exists townships_admin_all on public.townships;
create policy townships_admin_all on public.townships for all to authenticated
  using ((select public.current_user_role()) = 'admin') with check ((select public.current_user_role()) = 'admin');

drop policy if exists properties_anon_read on public.properties;
create policy properties_anon_read on public.properties for select to anon using (is_published = true);
drop policy if exists properties_auth_read on public.properties;
create policy properties_auth_read on public.properties for select to authenticated using (is_published = true or (select public.is_staff()));
drop policy if exists properties_admin_all on public.properties;
create policy properties_admin_all on public.properties for all to authenticated
  using ((select public.current_user_role()) = 'admin') with check ((select public.current_user_role()) = 'admin');

drop policy if exists units_public_read on public.units;
create policy units_public_read on public.units for select to public using (true);
drop policy if exists units_admin_all on public.units;
create policy units_admin_all on public.units for all to authenticated
  using ((select public.current_user_role()) = 'admin') with check ((select public.current_user_role()) = 'admin');

drop policy if exists saved_properties_own on public.saved_properties;
create policy saved_properties_own on public.saved_properties for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()) and (select public.is_active_account()));

drop policy if exists viewing_requests_select_rbac on public.viewing_requests;
create policy viewing_requests_select_rbac on public.viewing_requests for select to authenticated
  using ((select auth.uid()) = user_id or (select public.current_user_role()) = 'admin' or ((select public.current_user_role()) = 'agent' and assigned_agent_id = (select auth.uid())));
drop policy if exists viewing_requests_insert_rbac on public.viewing_requests;
create policy viewing_requests_insert_rbac on public.viewing_requests for insert to authenticated
  with check ((select public.current_user_role()) = 'admin' or ((select auth.uid()) = user_id and (select public.is_active_account()) and status = 'Pending' and admin_notes = ''));
drop policy if exists viewing_requests_update_rbac on public.viewing_requests;
create policy viewing_requests_update_rbac on public.viewing_requests for update to authenticated
  using ((select public.current_user_role()) = 'admin' or ((select public.current_user_role()) = 'agent' and assigned_agent_id = (select auth.uid())))
  with check ((select public.current_user_role()) = 'admin' or ((select public.current_user_role()) = 'agent' and assigned_agent_id = (select auth.uid())));

drop policy if exists reservations_select_rbac on public.reservations;
create policy reservations_select_rbac on public.reservations for select to authenticated
  using ((select auth.uid()) = user_id or (select public.current_user_role()) = 'admin' or ((select public.current_user_role()) = 'agent' and assigned_agent_id = (select auth.uid())));
drop policy if exists reservations_update_rbac on public.reservations;
create policy reservations_update_rbac on public.reservations for update to authenticated
  using ((select public.current_user_role()) = 'admin' or ((select public.current_user_role()) = 'agent' and assigned_agent_id = (select auth.uid())))
  with check ((select public.current_user_role()) = 'admin' or ((select public.current_user_role()) = 'agent' and assigned_agent_id = (select auth.uid())));

drop policy if exists payments_select_rbac on public.payments;
create policy payments_select_rbac on public.payments for select to authenticated
  using ((select auth.uid()) = user_id or (select public.current_user_role()) = 'admin');
drop policy if exists payments_insert_rbac on public.payments;
create policy payments_insert_rbac on public.payments for insert to authenticated
  with check (
    (select public.current_user_role()) = 'admin'
    or (
      (select auth.uid()) = user_id and (select public.is_active_account()) and status = 'Pending Verification'
      and verified_by is null and verified_at is null
      and (admin_notes is null or admin_notes = '')
      and exists (
        select 1 from public.reservations r
        where r.id = reservation_id and r.user_id = (select auth.uid()) and r.status <> 'Cancelled'
      )
    )
  );
drop policy if exists payments_update_admin on public.payments;
create policy payments_update_admin on public.payments for update to authenticated
  using ((select public.current_user_role()) = 'admin') with check ((select public.current_user_role()) = 'admin');

drop policy if exists support_threads_select_rbac on public.support_threads;
create policy support_threads_select_rbac on public.support_threads for select to authenticated
  using ((select auth.uid()) = user_id or (select public.current_user_role()) = 'admin' or ((select public.current_user_role()) = 'agent' and (assigned_agent_id is null or assigned_agent_id = (select auth.uid()))));
drop policy if exists support_threads_insert_rbac on public.support_threads;
create policy support_threads_insert_rbac on public.support_threads for insert to authenticated
  with check ((select public.is_staff()) or ((select auth.uid()) = user_id and (select public.is_active_account()) and status = 'Open' and priority = 'normal'));
drop policy if exists support_threads_update_rbac on public.support_threads;
create policy support_threads_update_rbac on public.support_threads for update to authenticated
  using ((select auth.uid()) = user_id or (select public.current_user_role()) = 'admin' or ((select public.current_user_role()) = 'agent' and (assigned_agent_id is null or assigned_agent_id = (select auth.uid()))))
  with check ((select public.current_user_role()) = 'admin' or ((select public.current_user_role()) = 'agent' and (assigned_agent_id is null or assigned_agent_id = (select auth.uid()))) or ((select auth.uid()) = user_id and (select public.is_active_account()) and status = 'Open'));

drop policy if exists support_messages_select_rbac on public.support_messages;
create policy support_messages_select_rbac on public.support_messages for select to authenticated
  using (
    (select public.current_user_role()) = 'admin'
    or exists (
      select 1 from public.support_threads t
      where t.id = thread_id
        and (t.user_id = (select auth.uid()) or ((select public.current_user_role()) = 'agent' and (t.assigned_agent_id is null or t.assigned_agent_id = (select auth.uid()))))
    )
  );
drop policy if exists support_messages_insert_rbac on public.support_messages;
create policy support_messages_insert_rbac on public.support_messages for insert to authenticated
  with check (
    (select public.current_user_role()) = 'admin'
    or (sender_role = 'buyer' and sender_id = (select auth.uid()) and (select public.is_active_account()) and exists (select 1 from public.support_threads t where t.id = thread_id and t.user_id = (select auth.uid())))
    or ((select public.current_user_role()) = 'agent' and sender_role = 'agent' and sender_id = (select auth.uid()) and exists (select 1 from public.support_threads t where t.id = thread_id and (t.assigned_agent_id is null or t.assigned_agent_id = (select auth.uid()))))
  );

drop policy if exists portal_settings_public_read on public.portal_settings;
create policy portal_settings_public_read on public.portal_settings for select to public using (true);
drop policy if exists portal_settings_admin_all on public.portal_settings;
create policy portal_settings_admin_all on public.portal_settings for all to authenticated
  using ((select public.current_user_role()) = 'admin') with check ((select public.current_user_role()) = 'admin');

drop policy if exists audit_logs_admin_select on public.audit_logs;
create policy audit_logs_admin_select on public.audit_logs for select to authenticated
  using ((select public.current_user_role()) = 'admin');
drop policy if exists audit_logs_staff_insert on public.audit_logs;
create policy audit_logs_staff_insert on public.audit_logs for insert to authenticated
  with check ((select public.is_staff()));

-- =============================================================================
-- 4. Realtime & Storage Buckets
-- =============================================================================

do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'units', 'reservations', 'payments', 'viewing_requests',
    'support_threads', 'support_messages', 'portal_settings'
  ] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = tbl
    ) then
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    end if;
  end loop;
end;
$$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('payment-proofs', 'payment-proofs', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('support-attachments', 'support-attachments', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('portal-media', 'portal-media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Buyers upload payment proofs" on storage.objects;
create policy "Buyers upload payment proofs" on storage.objects for insert to authenticated
  with check (bucket_id = 'payment-proofs' and ((select auth.uid()))::text = (storage.foldername(name))[1] and (select public.is_active_account()));
drop policy if exists "Buyers and staff read payment proofs" on storage.objects;
create policy "Buyers and staff read payment proofs" on storage.objects for select to authenticated
  using (
    bucket_id = 'payment-proofs'
    and (
      (select public.current_user_role()) = 'admin'
      or (
        ((select auth.uid()))::text = (storage.foldername(name))[1]
        and (select public.is_active_account())
      )
    )
  );

drop policy if exists "Buyers and staff upload support attachments" on storage.objects;
create policy "Buyers and staff upload support attachments" on storage.objects for insert to authenticated
  with check (bucket_id = 'support-attachments' and ((((select auth.uid()))::text = (storage.foldername(name))[1] and (select public.is_active_account())) or (select public.is_staff())));
drop policy if exists "Buyers and staff read support attachments" on storage.objects;
create policy "Buyers and staff read support attachments" on storage.objects for select to authenticated
  using (
    bucket_id = 'support-attachments'
    and (
      (select public.is_staff())
      or (
        ((select auth.uid()))::text = (storage.foldername(name))[1]
        and (select public.is_active_account())
      )
    )
  );

drop policy if exists portal_media_public_read on storage.objects;
create policy portal_media_public_read on storage.objects for select to public
  using (bucket_id = 'portal-media');
drop policy if exists portal_media_admin_write on storage.objects;
create policy portal_media_admin_write on storage.objects for insert to authenticated
  with check (bucket_id = 'portal-media' and (select public.current_user_role()) = 'admin');
drop policy if exists portal_media_admin_delete on storage.objects;
create policy portal_media_admin_delete on storage.objects for delete to authenticated
  using (bucket_id = 'portal-media' and (select public.current_user_role()) = 'admin');
