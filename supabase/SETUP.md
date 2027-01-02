# LostLink setup

LostLink's student-facing experience works without student accounts. Supabase is still required for live reports, claims and moderation. The only sign-in is for administrators.

## 1. Create a Supabase project

1. Open https://supabase.com/dashboard and create a project.
2. Wait for provisioning to finish.
3. Open Project Settings → API.
4. Copy the Project URL and the publishable/anon key. Never place the service-role key in the browser or commit it to GitHub.

## 2. Configure the local app

Create `.env.local` in the project root:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
```

Replace the placeholders and restart Vite after changing environment variables. Do not commit `.env.local`.

## 3. Create the database

In Supabase → SQL Editor, run these files in this exact order:

1. `supabase/schema.sql`
2. `supabase/migrations/20270102_security_storage_claims.sql`
3. `supabase/migrations/20270102_public_no_login.sql`

The second migration creates the private item-photo bucket and the admin security functions. The third migration enables public no-account report and claim submissions, makes the contact details private, and adds admin moderation for claims. The current public forms do not upload item photos.

## 4. Create the administrator account

Student registration is not part of the public website. Create the administrator account directly in Supabase:

1. Open Authentication → Users in the Supabase dashboard.
2. Add a user with the administrator's email and a strong password.
3. In SQL Editor, run this query after replacing the email:

```sql
update public.profiles
set role = 'admin'
where id = (
  select id from auth.users
  where email = 'YOUR_ADMIN_EMAIL'
);
```

This is a trusted SQL-editor operation. Never expose the service-role key or add public admin registration.

## 5. Run the website

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite.

## How the no-login workflow works

- Anyone can browse active, approved reports.
- Anyone can submit a lost-item or found-item report without creating an account.
- Every submission must include at least one contact method: email or mobile number.
- New reports remain pending until an administrator approves them.
- Anyone can submit an ownership claim on an active found-item report without logging in.
- Report and claimant contact details are stored in separate private tables. They are not included in public report queries and are only retrievable by an administrator.
- Administrators can review reports and claims in the Admin panel. Claim approval marks the found-item report resolved.
- The current moderation flow is manual. LostLink does not yet send automatic email or SMS notifications, so the administrator must use the private contact details to coordinate between the two parties.

## Important limitations

- No public photo upload is enabled in the no-login forms yet.
- CAPTCHA and automated abuse/rate limiting still need to be added before opening the site to a large public audience.
- The 3D campus is an illustrative Galgotias-inspired model, not a surveyed digital twin.
- Live features remain unavailable until the Supabase project is configured and all three SQL files above have been run.

Never share the service-role key, database password, or private contact details.
