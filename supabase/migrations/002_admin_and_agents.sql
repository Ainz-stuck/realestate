-- Megaworld Residences Admin Control Plane & Live Agent Inquiry Schema
-- Run in Supabase SQL Editor for project: hjoskfaheqgerukhbhoq (after 001_portal_schema.sql)
-- Idempotent migration with strict RBAC RLS via public.current_user_role()

-- 1. Extend public.profiles with role & agent profile metadata
alter table public.profiles
  add column if not exists role text not null default 'customer'
    check (role in ('customer', 'agent', 'admin')),
  add column if not exists is_active boolean not null default true,
  add column if not exists agent_title text not null default 'Property Specialist',
  add column if not exists agent_phone text not null default '+63 (02) 8888-6342',
  add column if not exists agent_office text not null default '36th St. cor. 11th Ave., Uptown Bonifacio, Taguig City',
  add column if not exists agent_hours text not null default 'Mon - Sat · 8:00 AM - 6:00 PM',
  add column if not exists agent_avatar_url text not null default '/assets/5d49efcfedc90095.png',
  add column if not exists agent_online boolean not null default false;

create index if not exists idx_profiles_role on public.profiles (role);

-- Non-recursive SECURITY DEFINER helpers for RLS policies
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role from public.profiles where id = auth.uid() and is_active = true limit 1),
    'customer'
  );
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_user_role() in ('admin', 'agent');
$$;

-- 2. Dynamic Townships Table
create table if not exists public.townships (
  slug text primary key,
  name text not null,
  location text not null,
  region text not null check (region in ('Metro Manila', 'Luzon', 'Visayas', 'Mindanao')),
  subtitle text not null default '',
  description text not null default '',
  address text not null default '',
  community_type text not null default '',
  lifestyle_tag text not null default 'Live · Work · Play · Learn',
  residences_count text not null default '',
  image text not null default '/assets/mw-mckinley-west.webp',
  dashboard_image text not null default '/assets/mw-mckinley-west.webp',
  bento_image text not null default '/assets/mw-mckinley-west.webp',
  hero_image text not null default '/assets/mw-mckinley-west.webp',
  about_text text not null default '',
  collection jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  sort_order integer not null default 100,
  updated_at timestamptz not null default now()
);

-- 3. Dynamic Properties Table
create table if not exists public.properties (
  slug text primary key,
  name text not null,
  location text not null,
  city_tag text not null,
  township_slug text not null references public.townships (slug) on update cascade,
  developer text not null default 'Megaworld Premier',
  type text not null check (type in ('Condominium', 'House & Lot', 'Commercial')),
  status text not null check (status in ('Pre-selling', 'Ready for Occupancy', 'Newly Launched')),
  badge text not null default 'Pre-selling',
  units_range text not null default '',
  area_range text not null default '',
  highlight text not null default '',
  starting_price text not null default '₱10.0M',
  starting_price_value numeric not null default 10,
  description text not null default '',
  overview_paragraphs text[] not null default '{}',
  location_summary text not null default '',
  image text not null default '/assets/mw-the-albany.webp',
  catalog_image text not null default '/assets/mw-the-albany.webp',
  hero_image text not null default '/assets/mw-the-albany.webp',
  summary_image text not null default '/assets/mw-the-albany.webp',
  amenities jsonb not null default '[]'::jsonb,
  default_agent_id uuid references public.profiles (id) on delete set null,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  sort_order integer not null default 100,
  updated_at timestamptz not null default now()
);

create index if not exists idx_properties_township on public.properties (township_slug);
create index if not exists idx_properties_published on public.properties (is_published, sort_order);

-- 4. Dynamic Inventory Units / Lots / Suites
create table if not exists public.inventory_units (
  id uuid primary key default gen_random_uuid(),
  property_slug text not null references public.properties (slug) on delete cascade,
  unit_code text not null,
  group_id text not null,
  group_prefix text not null default 'Floor',
  group_label text not null default 'Floor 08',
  unit_type text not null,
  area_sqm integer not null default 50,
  price_numeric numeric not null check (price_numeric >= 0),
  orientation text not null default 'City View',
  status text not null default 'Available' check (status in ('Available', 'Reserved', 'Sold')),
  updated_at timestamptz not null default now(),
  unique (property_slug, unit_code)
);

create index if not exists idx_inventory_units_prop_group on public.inventory_units (property_slug, group_id);

-- 5. Singleton Portal Settings (Global Customer Controls)
create table if not exists public.portal_settings (
  id text primary key default 'default',
  announcement_enabled boolean not null default false,
  announcement_text text not null default 'Schedule a private showroom tour with our Megaworld Premier specialists.',
  reservation_fee numeric not null default 100000,
  default_downpayment_pct integer not null default 20,
  default_term_years integer not null default 20,
  default_annual_rate_pct numeric not null default 5.0,
  featured_property_slugs text[] not null default array['the-albany', 'arcovia-palazzo', 'arden-botanical-village'],
  featured_township_slugs text[] not null default array['eastwood-city', 'uptown-bonifacio', 'iloilo-business-park'],
  support_greeting_text text not null default 'Thank you for reaching out. Your inquiry is now queued for a Megaworld Property Specialist who will reply here shortly.',
  updated_at timestamptz not null default now()
);

insert into public.portal_settings (id)
values ('default')
on conflict (id) do nothing;

-- 6. Extend Operations Tables (Viewings, Reservations, Payments) with Agent Assignment & Admin Notes
alter table public.scheduled_viewings
  add column if not exists assigned_agent_id uuid references public.profiles (id) on delete set null,
  add column if not exists admin_notes text not null default '';

alter table public.reservations
  add column if not exists assigned_agent_id uuid references public.profiles (id) on delete set null,
  add column if not exists admin_notes text not null default '';

alter table public.payments
  add column if not exists verified_by uuid references public.profiles (id) on delete set null,
  add column if not exists verified_at timestamptz,
  add column if not exists admin_notes text not null default '';

create index if not exists idx_viewings_agent on public.scheduled_viewings (assigned_agent_id);
create index if not exists idx_reservations_agent on public.reservations (assigned_agent_id);

-- 7. Live Agent Inquiry Threads + Link support_messages
create table if not exists public.inquiry_threads (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles (id) on delete cascade,
  customer_name text not null default '',
  customer_email text not null default '',
  property_slug text not null,
  unit_id text not null default '',
  assigned_agent_id uuid references public.profiles (id) on delete set null,
  status text not null default 'open' check (status in ('open', 'pending', 'resolved')),
  priority text not null default 'normal' check (priority in ('normal', 'high')),
  subject text not null default 'Property Consultation',
  last_message_preview text not null default '',
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_inquiry_threads_customer on public.inquiry_threads (customer_id, last_message_at desc);
create index if not exists idx_inquiry_threads_agent on public.inquiry_threads (assigned_agent_id, status, last_message_at desc);
create index if not exists idx_inquiry_threads_status on public.inquiry_threads (status, last_message_at desc);

alter table public.support_messages
  add column if not exists thread_id uuid references public.inquiry_threads (id) on delete cascade,
  add column if not exists sender_id uuid references public.profiles (id) on delete set null;

create index if not exists idx_support_messages_thread on public.support_messages (thread_id, created_at asc);

-- 8. Audit Logs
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

create index if not exists idx_audit_logs_created on public.audit_logs (created_at desc);

-- 9. Enable RLS on all new tables
alter table public.townships enable row level security;
alter table public.properties enable row level security;
alter table public.inventory_units enable row level security;
alter table public.portal_settings enable row level security;
alter table public.inquiry_threads enable row level security;
alter table public.audit_logs enable row level security;

-- 10. Strict RBAC RLS Policies
-- Profiles: users read/update own profile without escalating role; public can read active agent cards; staff/admin read all
drop policy if exists "profiles_own_all" on public.profiles;
drop policy if exists "profiles_select_rbac" on public.profiles;
drop policy if exists "profiles_insert_self" on public.profiles;
drop policy if exists "profiles_update_rbac" on public.profiles;

create policy "profiles_select_rbac" on public.profiles
  for select using (
    auth.uid() = id
    or (role = 'agent' and is_active = true)
    or public.is_staff()
  );

create policy "profiles_insert_self" on public.profiles
  for insert with check (
    auth.uid() = id and role = 'customer'
  );

create policy "profiles_update_rbac" on public.profiles
  for update using (
    auth.uid() = id or public.current_user_role() = 'admin'
  )
  with check (
    public.current_user_role() = 'admin'
    or (auth.uid() = id and role = public.current_user_role())
  );

-- Townships: public read published, admin full write
drop policy if exists "townships_public_read" on public.townships;
drop policy if exists "townships_admin_all" on public.townships;
create policy "townships_public_read" on public.townships
  for select using (is_published = true or public.is_staff());
create policy "townships_admin_all" on public.townships
  for all using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- Properties: public read published, admin full write
drop policy if exists "properties_public_read" on public.properties;
drop policy if exists "properties_admin_all" on public.properties;
create policy "properties_public_read" on public.properties
  for select using (is_published = true or public.is_staff());
create policy "properties_admin_all" on public.properties
  for all using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- Inventory Units: public read, admin full write
drop policy if exists "inventory_units_public_read" on public.inventory_units;
drop policy if exists "inventory_units_admin_all" on public.inventory_units;
create policy "inventory_units_public_read" on public.inventory_units
  for select using (true);
create policy "inventory_units_admin_all" on public.inventory_units
  for all using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- Portal Settings: public read, admin write
drop policy if exists "portal_settings_public_read" on public.portal_settings;
drop policy if exists "portal_settings_admin_all" on public.portal_settings;
create policy "portal_settings_public_read" on public.portal_settings
  for select using (true);
create policy "portal_settings_admin_all" on public.portal_settings
  for all using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- Scheduled Viewings: customer own, agent assigned, admin all
drop policy if exists "scheduled_viewings_own_all" on public.scheduled_viewings;
drop policy if exists "scheduled_viewings_rbac_select" on public.scheduled_viewings;
drop policy if exists "scheduled_viewings_rbac_insert" on public.scheduled_viewings;
drop policy if exists "scheduled_viewings_rbac_update" on public.scheduled_viewings;
drop policy if exists "scheduled_viewings_admin_delete" on public.scheduled_viewings;

create policy "scheduled_viewings_rbac_select" on public.scheduled_viewings
  for select using (
    auth.uid() = user_id
    or public.current_user_role() = 'admin'
    or (public.current_user_role() = 'agent' and assigned_agent_id = auth.uid())
  );
create policy "scheduled_viewings_rbac_insert" on public.scheduled_viewings
  for insert with check (
    public.current_user_role() = 'admin'
    or (
      auth.uid() = user_id
      and status = 'Scheduled'
      and admin_notes = ''
    )
  );
create policy "scheduled_viewings_rbac_update" on public.scheduled_viewings
  for update using (
    public.current_user_role() = 'admin'
    or (public.current_user_role() = 'agent' and assigned_agent_id = auth.uid())
  )
  with check (
    public.current_user_role() = 'admin'
    or (public.current_user_role() = 'agent' and assigned_agent_id = auth.uid())
  );
create policy "scheduled_viewings_admin_delete" on public.scheduled_viewings
  for delete using (public.current_user_role() = 'admin');

-- Reservations: customer own pending insert, agent assigned update, admin all
drop policy if exists "reservations_own_all" on public.reservations;
drop policy if exists "reservations_rbac_select" on public.reservations;
drop policy if exists "reservations_rbac_insert" on public.reservations;
drop policy if exists "reservations_rbac_update" on public.reservations;
drop policy if exists "reservations_admin_delete" on public.reservations;

create policy "reservations_rbac_select" on public.reservations
  for select using (
    auth.uid() = user_id
    or public.current_user_role() = 'admin'
    or (public.current_user_role() = 'agent' and assigned_agent_id = auth.uid())
  );
create policy "reservations_rbac_insert" on public.reservations
  for insert with check (
    public.current_user_role() = 'admin'
    or (
      auth.uid() = user_id
      and status = 'Pending Verification'
      and admin_notes = ''
    )
  );
create policy "reservations_rbac_update" on public.reservations
  for update using (
    public.current_user_role() = 'admin'
    or (public.current_user_role() = 'agent' and assigned_agent_id = auth.uid())
  )
  with check (
    public.current_user_role() = 'admin'
    or (public.current_user_role() = 'agent' and assigned_agent_id = auth.uid())
  );
create policy "reservations_admin_delete" on public.reservations
  for delete using (public.current_user_role() = 'admin');

-- Payments: customer own pending insert, admin all
drop policy if exists "payments_own_all" on public.payments;
drop policy if exists "payments_rbac_select" on public.payments;
drop policy if exists "payments_rbac_insert" on public.payments;
drop policy if exists "payments_admin_update" on public.payments;
drop policy if exists "payments_admin_delete" on public.payments;

create policy "payments_rbac_select" on public.payments
  for select using (
    auth.uid() = user_id or public.current_user_role() = 'admin'
  );
create policy "payments_rbac_insert" on public.payments
  for insert with check (
    public.current_user_role() = 'admin'
    or (
      auth.uid() = user_id
      and status = 'Pending Verification'
      and verified_by is null
      and verified_at is null
      and admin_notes = ''
    )
  );
create policy "payments_admin_update" on public.payments
  for update using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');
create policy "payments_admin_delete" on public.payments
  for delete using (public.current_user_role() = 'admin');

-- Inquiry Threads: customer own (protected columns via trigger), agent unassigned/self-assigned, admin all
drop policy if exists "inquiry_threads_rbac_select" on public.inquiry_threads;
drop policy if exists "inquiry_threads_rbac_insert" on public.inquiry_threads;
drop policy if exists "inquiry_threads_rbac_update" on public.inquiry_threads;
drop policy if exists "inquiry_threads_admin_delete" on public.inquiry_threads;

create policy "inquiry_threads_rbac_select" on public.inquiry_threads
  for select using (
    auth.uid() = customer_id
    or public.current_user_role() = 'admin'
    or (
      public.current_user_role() = 'agent'
      and (assigned_agent_id is null or assigned_agent_id = auth.uid())
    )
  );
create policy "inquiry_threads_rbac_insert" on public.inquiry_threads
  for insert with check (
    public.is_staff()
    or (
      auth.uid() = customer_id
      and status = 'open'
      and priority = 'normal'
    )
  );
create policy "inquiry_threads_rbac_update" on public.inquiry_threads
  for update using (
    auth.uid() = customer_id
    or public.current_user_role() = 'admin'
    or (
      public.current_user_role() = 'agent'
      and (assigned_agent_id is null or assigned_agent_id = auth.uid())
    )
  )
  with check (
    public.current_user_role() = 'admin'
    or (
      public.current_user_role() = 'agent'
      and (assigned_agent_id is null or assigned_agent_id = auth.uid())
    )
    or (
      auth.uid() = customer_id
      and status in ('open', 'pending')
    )
  );
create policy "inquiry_threads_admin_delete" on public.inquiry_threads
  for delete using (public.current_user_role() = 'admin');

-- Prevent non-staff customers from altering assignment or priority on inquiry_threads
create or replace function public.guard_inquiry_thread_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_staff() then
    if new.assigned_agent_id is distinct from old.assigned_agent_id
      or new.priority is distinct from old.priority
      or new.customer_id is distinct from old.customer_id then
      raise exception 'Customers cannot modify thread assignment or priority';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_inquiry_thread_update on public.inquiry_threads;
create trigger trg_guard_inquiry_thread_update
  before update on public.inquiry_threads
  for each row execute procedure public.guard_inquiry_thread_update();

-- Auto-insert one-time concierge greeting strictly AFTER the buyer's first message
drop trigger if exists trg_inquiry_thread_greeting on public.inquiry_threads;

create or replace function public.insert_thread_greeting()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  greeting text;
begin
  if new.sender <> 'buyer' or new.thread_id is null then
    return new;
  end if;

  if exists (
    select 1 from public.support_messages
    where thread_id = new.thread_id and sender = 'agent'
  ) then
    return new;
  end if;

  select coalesce(
    (select support_greeting_text from public.portal_settings where id = 'default'),
    'Thank you for reaching out. Your inquiry is now queued for a Megaworld Property Specialist who will reply here shortly.'
  ) into greeting;

  insert into public.support_messages (
    user_id,
    thread_id,
    property_slug,
    unit_id,
    sender,
    sender_name,
    role_label,
    body,
    created_at
  )
  values (
    new.user_id,
    new.thread_id,
    new.property_slug,
    new.unit_id,
    'agent',
    'Megaworld Concierge',
    'Concierge Desk',
    greeting,
    new.created_at + interval '1 millisecond'
  );
  return new;
end;
$$;

drop trigger if exists trg_support_message_greeting on public.support_messages;
create trigger trg_support_message_greeting
  after insert on public.support_messages
  for each row execute procedure public.insert_thread_greeting();

-- Exact server-side pipeline sum (avoids PostgREST 1,000-row cap)
create or replace function public.get_reservation_pipeline_total()
returns numeric
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(sum(unit_price), 0)
  from public.reservations
  where status <> 'Cancelled';
$$;

-- Support Messages: customer can ONLY insert sender='buyer'; staff insert sender='agent'
drop policy if exists "support_messages_own_all" on public.support_messages;
drop policy if exists "support_messages_rbac_select" on public.support_messages;
drop policy if exists "support_messages_rbac_insert" on public.support_messages;
drop policy if exists "support_messages_admin_delete" on public.support_messages;

create policy "support_messages_rbac_select" on public.support_messages
  for select using (
    auth.uid() = user_id
    or public.current_user_role() = 'admin'
    or (
      public.current_user_role() = 'agent'
      and exists (
        select 1 from public.inquiry_threads t
        where t.id = support_messages.thread_id
          and (t.assigned_agent_id is null or t.assigned_agent_id = auth.uid())
      )
    )
  );

create policy "support_messages_rbac_insert" on public.support_messages
  for insert with check (
    (
      auth.uid() = user_id
      and sender = 'buyer'
      and sender_id = auth.uid()
    )
    or public.current_user_role() = 'admin'
    or (
      public.current_user_role() = 'agent'
      and sender = 'agent'
      and sender_id = auth.uid()
      and exists (
        select 1 from public.inquiry_threads t
        where t.id = support_messages.thread_id
          and (t.assigned_agent_id is null or t.assigned_agent_id = auth.uid())
      )
    )
  );

create policy "support_messages_admin_delete" on public.support_messages
  for delete using (public.current_user_role() = 'admin');

-- Audit Logs: staff insert, admin read
drop policy if exists "audit_logs_admin_select" on public.audit_logs;
drop policy if exists "audit_logs_staff_insert" on public.audit_logs;
create policy "audit_logs_admin_select" on public.audit_logs
  for select using (public.current_user_role() = 'admin');
create policy "audit_logs_staff_insert" on public.audit_logs
  for insert with check (public.is_staff());

-- 11. Realtime Publication (idempotent)
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'inquiry_threads',
    'support_messages',
    'reservations',
    'payments',
    'scheduled_viewings',
    'inventory_units',
    'portal_settings'
  ]
  loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = tbl
    ) then
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    end if;
  end loop;
end $$;

-- 12. Storage Bucket for Admin Media Uploads
insert into storage.buckets (id, name, public)
values ('portal-media', 'portal-media', true)
on conflict (id) do nothing;

drop policy if exists "portal_media_public_read" on storage.objects;
drop policy if exists "portal_media_admin_write" on storage.objects;
drop policy if exists "portal_media_admin_delete" on storage.objects;

create policy "portal_media_public_read" on storage.objects
  for select using (bucket_id = 'portal-media');

create policy "portal_media_admin_write" on storage.objects
  for insert with check (
    bucket_id = 'portal-media' and public.current_user_role() = 'admin'
  );

create policy "portal_media_admin_delete" on storage.objects
  for delete using (
    bucket_id = 'portal-media' and public.current_user_role() = 'admin'
  );
