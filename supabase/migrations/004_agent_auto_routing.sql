-- Incremental migration for smart inquiry routing, online agent availability,
-- and active-agent reservation assignment. Safe to run on existing databases.

alter table public.profiles
  add column if not exists agent_online boolean not null default false;

alter table public.properties
  add column if not exists default_agent_id uuid references public.profiles (id) on delete set null;

create index if not exists properties_default_agent_id_idx
  on public.properties (default_agent_id)
  where default_agent_id is not null;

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

revoke all on function public.pick_available_support_agent(text) from public, anon;
revoke all on function public.auto_assign_waiting_threads() from public, anon;
grant execute on function public.pick_available_support_agent(text) to authenticated, service_role;
grant execute on function public.auto_assign_waiting_threads() to authenticated, service_role;
