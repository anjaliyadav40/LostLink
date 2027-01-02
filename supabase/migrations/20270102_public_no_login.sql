-- Public no-account reporting and claim intake.
-- Apply AFTER all previous LostLink migrations. Contact details are never
-- selectable by anon/authenticated clients; only admin RPCs can read them.

alter table public.reports alter column user_id drop not null;
alter table public.claims alter column claimant_id drop not null;

create table if not exists public.report_contacts (
  report_id uuid primary key references public.reports(id) on delete cascade,
  email text,
  phone text,
  created_at timestamptz not null default now(),
  constraint report_contact_method check (
    (nullif(trim(email), '') is not null) or (nullif(trim(phone), '') is not null)
  )
);
create table if not exists public.claim_contacts (
  claim_id uuid primary key references public.claims(id) on delete cascade,
  email text,
  phone text,
  created_at timestamptz not null default now(),
  constraint claim_contact_method check (
    (nullif(trim(email), '') is not null) or (nullif(trim(phone), '') is not null)
  )
);
alter table public.report_contacts enable row level security;
alter table public.claim_contacts enable row level security;
revoke all on public.report_contacts from anon, authenticated;
revoke all on public.claim_contacts from anon, authenticated;

create or replace function public.submit_public_report(
  p_kind text, p_title text, p_description text, p_category text,
  p_campus_zone text, p_specific_location text, p_event_date date,
  p_email text, p_phone text
) returns public.reports
language plpgsql security definer set search_path=public
as $$
declare v_report public.reports;
begin
  if nullif(trim(p_email),'') is null and nullif(trim(p_phone),'') is null then
    raise exception 'Enter an email address or mobile number so the moderation team can contact you';
  end if;
  if length(trim(p_title)) not between 3 and 100 or length(trim(p_description)) not between 10 and 2000 then
    raise exception 'Please check the item name and description';
  end if;
  if p_kind not in ('lost','found') then raise exception 'Invalid report type'; end if;
  if p_event_date is null or p_event_date > current_date then raise exception 'Please choose a valid item date'; end if;
  insert into public.reports(user_id,kind,title,description,category,campus_zone,specific_location,event_date,status)
  values(null,p_kind::public.report_kind,trim(p_title),trim(p_description),trim(p_category),trim(p_campus_zone),nullif(trim(p_specific_location),''),p_event_date,'pending')
  returning * into v_report;
  insert into public.report_contacts(report_id,email,phone)
  values(v_report.id,nullif(trim(p_email),''),nullif(trim(p_phone),''));
  return v_report;
end;
$$;

create or replace function public.submit_public_claim(
  p_report_id uuid, p_message text, p_proof_note text, p_email text, p_phone text
) returns public.claims
language plpgsql security definer set search_path=public
as $$
declare v_report public.reports; v_claim public.claims;
begin
  if nullif(trim(p_email),'') is null and nullif(trim(p_phone),'') is null then
    raise exception 'Enter an email address or mobile number so the moderation team can contact you';
  end if;
  if length(trim(p_message)) not between 10 and 1500 then raise exception 'Please add more detail to your claim'; end if;
  select * into v_report from public.reports where id=p_report_id and kind='found' and status='active' for share;
  if not found then raise exception 'This found-item report is no longer available'; end if;
  insert into public.claims(report_id,claimant_id,message,proof_note,status)
  values(p_report_id,null,trim(p_message),nullif(trim(p_proof_note),''),'pending')
  returning * into v_claim;
  insert into public.claim_contacts(claim_id,email,phone)
  values(v_claim.id,nullif(trim(p_email),''),nullif(trim(p_phone),''));
  return v_claim;
end;
$$;

create or replace function public.admin_get_report_contact(p_report_id uuid)
returns table(email text, phone text)
language plpgsql security definer set search_path=public
as $$
begin
  if not public.is_current_user_admin() then raise exception 'Administrator access required'; end if;
  return query select c.email,c.phone from public.report_contacts c where c.report_id=p_report_id;
end;
$$;
create or replace function public.admin_get_claim_contact(p_claim_id uuid)
returns table(email text, phone text)
language plpgsql security definer set search_path=public
as $$
begin
  if not public.is_current_user_admin() then raise exception 'Administrator access required'; end if;
  return query select c.email,c.phone from public.claim_contacts c where c.claim_id=p_claim_id;
end;
$$;

-- Admins mediate no-account claims. Approval resolves the found-item report.
create or replace function public.admin_review_public_claim(p_claim_id uuid,p_decision text)
returns public.claims
language plpgsql security definer set search_path=public
as $$
declare v_claim public.claims; v_report public.reports;
begin
  if not public.is_current_user_admin() then raise exception 'Administrator access required'; end if;
  if p_decision not in ('approved','rejected') then raise exception 'Invalid decision'; end if;
  select * into v_claim from public.claims where id=p_claim_id for update;
  if not found or v_claim.status <> 'pending' then raise exception 'Claim is no longer pending'; end if;
  select * into v_report from public.reports where id=v_claim.report_id for update;
  if v_report.status <> 'active' then raise exception 'Report is no longer active'; end if;
  update public.claims set status=p_decision::public.claim_status where id=p_claim_id returning * into v_claim;
  if p_decision='approved' then
    update public.reports set status='resolved',resolved_at=now() where id=v_report.id;
    update public.claims set status='rejected' where report_id=v_report.id and id<>p_claim_id and status='pending';
  end if;
  return v_claim;
end;
$$;

-- Anonymous visitors may only execute the two validated intake functions.
revoke all on function public.submit_public_report(text,text,text,text,text,text,date,text,text) from public;
revoke all on function public.submit_public_claim(uuid,text,text,text,text) from public;
grant execute on function public.submit_public_report(text,text,text,text,text,text,date,text,text) to anon,authenticated;
grant execute on function public.submit_public_claim(uuid,text,text,text,text) to anon,authenticated;
revoke all on function public.admin_get_report_contact(uuid) from public;
revoke all on function public.admin_get_claim_contact(uuid) from public;
revoke all on function public.admin_review_public_claim(uuid,text) from public;
grant execute on function public.admin_get_report_contact(uuid) to authenticated;
grant execute on function public.admin_get_claim_contact(uuid) to authenticated;
grant execute on function public.admin_review_public_claim(uuid,text) to authenticated;

-- The legacy review_report RPC must support public reports with no user_id.
create or replace function public.review_report(p_report_id uuid,p_decision text)
returns public.reports
language plpgsql security definer set search_path=public
as $$
declare v_report public.reports;
begin
  if not public.is_current_user_admin() then raise exception 'Administrator access required'; end if;
  if p_decision not in ('active','rejected') then raise exception 'Invalid decision'; end if;
  select * into v_report from public.reports where id=p_report_id for update;
  if not found or v_report.status <> 'pending' then raise exception 'Only pending reports can be reviewed'; end if;
  update public.reports set status=p_decision::public.report_status where id=p_report_id returning * into v_report;
  if v_report.user_id is not null then
    insert into public.notifications(user_id,report_id,title,body)
    values(v_report.user_id,v_report.id,
      case when p_decision='active' then 'Your report is published' else 'Your report was not approved' end,
      case when p_decision='active' then 'Your LostLink report is now visible in the campus finder.' else 'Your LostLink report was not approved for publication.' end);
  end if;
  return v_report;
end;
$$;
