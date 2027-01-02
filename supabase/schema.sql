-- LostLink initial database schema for Supabase.
-- Run in Supabase SQL Editor. Never put the service_role key in the browser.

create extension if not exists pgcrypto;

create type public.profile_role as enum ('user', 'admin');
create type public.report_kind as enum ('lost', 'found');
create type public.report_status as enum ('pending', 'active', 'resolved', 'rejected');
create type public.claim_status as enum ('pending', 'approved', 'rejected', 'withdrawn');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  avatar_url text,
  role public.profile_role not null default 'user',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind public.report_kind not null,
  title text not null check (char_length(title) between 3 and 100),
  description text not null check (char_length(description) between 10 and 2000),
  category text not null,
  campus_zone text not null,
  specific_location text,
  event_date date not null,
  image_path text,
  status public.report_status not null default 'pending',
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.claims (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  claimant_id uuid not null references public.profiles(id) on delete cascade,
  message text not null check (char_length(message) between 10 and 1500),
  proof_note text,
  status public.claim_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (report_id, claimant_id)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  report_id uuid references public.reports(id) on delete cascade,
  claim_id uuid references public.claims(id) on delete cascade,
  title text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index reports_public_feed_idx on public.reports(status, created_at desc);
create index reports_owner_idx on public.reports(user_id, created_at desc);
create index reports_filter_idx on public.reports(kind, category, campus_zone);
create index claims_report_idx on public.claims(report_id, created_at desc);
create index notifications_user_idx on public.notifications(user_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
create trigger reports_updated_at before update on public.reports
for each row execute function public.set_updated_at();
create trigger claims_updated_at before update on public.claims
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.reports enable row level security;
alter table public.claims enable row level security;
alter table public.notifications enable row level security;

create policy "Profiles visible to authenticated users"
on public.profiles for select to authenticated using (true);
create policy "Users insert own profile"
on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "Users update own profile"
on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "Active reports visible to everyone"
on public.reports for select to anon, authenticated using (status = 'active' or user_id = auth.uid());
create policy "Authenticated users create own reports"
on public.reports for insert to authenticated with check (user_id = auth.uid() and status = 'pending');
create policy "Owners update their pending or active reports"
on public.reports for update to authenticated
using (user_id = auth.uid() and status in ('pending', 'active'))
with check (user_id = auth.uid() and status in ('pending', 'active', 'resolved'));
create policy "Owners delete their pending reports"
on public.reports for delete to authenticated using (user_id = auth.uid() and status = 'pending');

create policy "Claimants and report owners can view claims"
on public.claims for select to authenticated
using (
  claimant_id = auth.uid()
  or exists (select 1 from public.reports r where r.id = report_id and r.user_id = auth.uid())
);
create policy "Authenticated users claim active reports not their own"
on public.claims for insert to authenticated
with check (
  claimant_id = auth.uid()
  and exists (select 1 from public.reports r where r.id = report_id and r.status = 'active' and r.user_id <> auth.uid())
);
create policy "Claimants can withdraw pending claims"
on public.claims for update to authenticated
using (claimant_id = auth.uid() and status = 'pending')
with check (claimant_id = auth.uid() and status = 'withdrawn');

create policy "Users view own notifications"
on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "Users mark own notifications read"
on public.notifications for update to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Create a PRIVATE Storage bucket named item-photos in the Supabase dashboard.
-- Add Storage policies separately after confirming the desired image visibility model.
