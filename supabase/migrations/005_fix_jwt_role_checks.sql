-- Fix PostgREST JWT role checks to use auth.role() (reads request.jwt.claims JSON)
-- instead of legacy request.jwt.claim.role GUC.

create or replace function public.prevent_client_role_escalation()
returns trigger
language plpgsql
security definer
set search_path to ''
as $$
begin
  if coalesce(auth.role(), '') = 'authenticated'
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
  if coalesce(auth.role(), '') <> 'service_role'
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
