-- Private Storage Buckets + RLS Policies + Realtime Publication for Support Chat

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'payment-proofs',
    'payment-proofs',
    false,
    10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  ),
  (
    'support-attachments',
    'support-attachments',
    false,
    10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'text/plain']
  )
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Payment proofs: buyers write/read only inside /{user_id}/..., staff read all
drop policy if exists "Buyers upload payment proofs" on storage.objects;
create policy "Buyers upload payment proofs"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'payment-proofs'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "Buyers and staff read payment proofs" on storage.objects;
create policy "Buyers and staff read payment proofs"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'payment-proofs'
    and (
      auth.uid()::text = (storage.foldername(name))[1]
      or public.is_staff()
    )
  );

-- Support attachments: buyers upload in /{user_id}/..., staff upload anywhere in support-attachments
drop policy if exists "Buyers and staff upload support attachments" on storage.objects;
create policy "Buyers and staff upload support attachments"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'support-attachments'
    and (
      auth.uid()::text = (storage.foldername(name))[1]
      or public.is_staff()
    )
  );

drop policy if exists "Buyers and staff read support attachments" on storage.objects;
create policy "Buyers and staff read support attachments"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'support-attachments'
    and (
      auth.uid()::text = (storage.foldername(name))[1]
      or public.is_staff()
    )
  );

-- Enable Realtime on support_messages for live Buyer <-> Specialist chat
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'support_messages'
  ) then
    alter publication supabase_realtime add table public.support_messages;
  end if;
end;
$$;
