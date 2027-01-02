-- LostLink security and workflow migration.
-- Apply AFTER supabase/schema.sql in the Supabase SQL Editor.
-- Keep item-photos private. The browser must only use the anon/publishable key.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('item-photos', 'item-photos', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Users can upload and delete only files in their own UUID folder.
create policy "Users upload own item photos"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'item-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users update own item photos"
on storage.objects for update to authenticated
using (
  bucket_id = 'item-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'item-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users delete own item photos"
on storage.objects for delete to authenticated
using (
  bucket_id = 'item-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- Signed URLs are generated only after the report owner or an active report
-- viewer has permission to read its image. This policy allows authenticated
-- access to an image only when its path is referenced by a report they can see.
create policy "Read photos attached to visible reports"
on storage.objects for select to authenticated
using (
  bucket_id = 'item-photos'
  and exists (
    select 1
    from public.reports r
    where r.image_path = storage.objects.name
      and (r.status = 'active' or r.user_id = auth.uid())
  )
);

-- Prevent ordinary users from changing their own role through profile updates.
create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role
     and coalesce(auth.jwt() ->> 'role', '') <> 'service_role'
     and current_user not in ('postgres', 'supabase_admin') then
    raise exception 'Profile role cannot be changed by this user';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role
before update on public.profiles
for each row execute function public.prevent_profile_role_escalation();

-- Claim decisions are atomic: the report owner can approve/reject a claim,
-- an approved claim resolves the report, and all affected parties are notified.
create or replace function public.review_claim(p_claim_id uuid, p_decision text)
returns public.claims
language plpgsql
security definer
set search_path = public
as $$
declare
  v_claim public.claims;
  v_report public.reports;
  v_other public.claims;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if p_decision not in ('approved', 'rejected') then
    raise exception 'Decision must be approved or rejected';
  end if;

  select * into v_claim
  from public.claims
  where id = p_claim_id
  for update;

  if not found then
    raise exception 'Claim not found';
  end if;

  select * into v_report
  from public.reports
  where id = v_claim.report_id
  for update;

  if v_report.user_id <> auth.uid() then
    raise exception 'Only the report owner can review this claim';
  end if;

  if v_claim.status <> 'pending' or v_report.status <> 'active' then
    raise exception 'This claim is no longer reviewable';
  end if;

  update public.claims
  set status = p_decision::public.claim_status
  where id = p_claim_id
  returning * into v_claim;

  if p_decision = 'approved' then
    update public.reports
    set status = 'resolved', resolved_at = now()
    where id = v_report.id;

    update public.claims
    set status = 'rejected'
    where report_id = v_report.id
      and id <> p_claim_id
      and status = 'pending';

    insert into public.notifications (user_id, report_id, claim_id, title, body)
    values
      (v_claim.claimant_id, v_report.id, v_claim.id, 'Claim approved', 'The report owner approved your claim. Contact them through the details shared in the app.'),
      (v_report.user_id, v_report.id, v_claim.id, 'Item marked resolved', 'You approved a claim and the report is now marked resolved.');

    insert into public.notifications (user_id, report_id, claim_id, title, body)
    select c.claimant_id, v_report.id, c.id, 'Claim closed', 'Another claim was approved for this item.'
    from public.claims c
    where c.report_id = v_report.id
      and c.id <> p_claim_id
      and c.status = 'rejected';
  else
    insert into public.notifications (user_id, report_id, claim_id, title, body)
    values (v_claim.claimant_id, v_report.id, v_claim.id, 'Claim update', 'The report owner could not verify this claim.');
  end if;

  return v_claim;
end;
$$;

revoke all on function public.review_claim(uuid, text) from public;
grant execute on function public.review_claim(uuid, text) to authenticated;

-- Admins may review all reports and claims. Role assignment itself remains a
-- manual trusted operation in the Supabase SQL editor.
create policy "Admins manage reports"
on public.reports for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "Admins manage claims"
on public.claims for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "Admins view all profiles"
on public.profiles for select to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "Admins view all notifications"
on public.notifications for select to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- Replace profile-subquery admin checks with a SECURITY DEFINER helper to
-- avoid recursive Row Level Security evaluation on the profiles table.
create or replace function public.is_current_user_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_current_user_admin() from public;
grant execute on function public.is_current_user_admin() to authenticated;

drop policy if exists "Admins manage reports" on public.reports;
create policy "Admins manage reports"
on public.reports for all to authenticated
using (public.is_current_user_admin())
with check (public.is_current_user_admin());

drop policy if exists "Admins manage claims" on public.claims;
create policy "Admins manage claims"
on public.claims for all to authenticated
using (public.is_current_user_admin())
with check (public.is_current_user_admin());

-- Authenticated users already have the base profile-read policy. Avoid adding
-- a second profile policy that queries profiles and recursively invokes RLS.
drop policy if exists "Admins view all profiles" on public.profiles;

drop policy if exists "Admins view all notifications" on public.notifications;
create policy "Admins view all notifications"
on public.notifications for select to authenticated
using (public.is_current_user_admin());

-- Reject role changes made in an authenticated user session. Trusted SQL
-- editor/service-role operations can still assign the first administrator.
create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null then
    raise exception 'Profile role cannot be changed by an authenticated user';
  end if;
  return new;
end;
$$;

-- Only found-item reports represent items that can be claimed by an owner.
drop policy if exists "Authenticated users claim active reports not their own" on public.claims;
create policy "Authenticated users claim active found reports not their own"
on public.claims for insert to authenticated
with check (
  claimant_id = auth.uid()
  and exists (
    select 1 from public.reports r
    where r.id = report_id
      and r.kind = 'found'
      and r.status = 'active'
      and r.user_id <> auth.uid()
  )
);

-- Admin-only report moderation. This RPC updates status and notifies the report owner.
create or replace function public.review_report(p_report_id uuid, p_decision text)
returns public.reports
language plpgsql
security definer
set search_path = public
as $$
declare
  v_report public.reports;
begin
  if auth.uid() is null or not public.is_current_user_admin() then
    raise exception 'Administrator access required';
  end if;

  if p_decision not in ('active', 'rejected') then
    raise exception 'Decision must be active or rejected';
  end if;

  select * into v_report
  from public.reports
  where id = p_report_id
  for update;

  if not found then
    raise exception 'Report not found';
  end if;

  if v_report.status <> 'pending' then
    raise exception 'Only pending reports can be reviewed';
  end if;

  update public.reports
  set status = p_decision::public.report_status
  where id = p_report_id
  returning * into v_report;

  insert into public.notifications (user_id, report_id, title, body)
  values (
    v_report.user_id,
    v_report.id,
    case when p_decision = 'active' then 'Your report is published' else 'Your report was not approved' end,
    case when p_decision = 'active'
      then 'Your LostLink report has been reviewed and is now visible in the campus finder.'
      else 'Your LostLink report was reviewed and was not approved for publication.'
    end
  );

  return v_report;
end;
$$;

revoke all on function public.review_report(uuid, text) from public;
grant execute on function public.review_report(uuid, text) to authenticated;

-- Prevent report owners from bypassing moderation by directly setting a
-- pending report to active/rejected. Admin RPCs are allowed through.
create or replace function public.protect_report_moderation_status()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.status is distinct from old.status
     and new.status in ('active', 'rejected')
     and auth.uid() is not null
     and not public.is_current_user_admin() then
    raise exception 'Only administrators can publish or reject reports';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_report_moderation_status on public.reports;
create trigger protect_report_moderation_status
before update on public.reports
for each row execute function public.protect_report_moderation_status();
