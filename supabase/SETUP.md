# LostLink Supabase setup

This guide connects the app to a real Supabase project. Until these steps are complete, signup, login, reports, claims and notifications remain unavailable. The app intentionally does not show demo listings.

## 1. Create a Supabase project

1. Open https://supabase.com/dashboard and create a project.
2. Wait for the database to finish provisioning.
3. Open Project Settings → API (or the API Keys section).
4. Copy the Project URL and the publishable/anon key. Never use or expose the service-role key in the browser.

## 2. Add local environment variables

In the LostLink project root, create a file named `.env.local`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
```

Replace both placeholder values with your project's values. Do not commit `.env.local` to GitHub. Restart Vite after changing environment variables.

## 3. Create the database

1. In Supabase, open SQL Editor.
2. Open this repository's `supabase/schema.sql`.
3. Paste the complete SQL into the editor and run it once.
4. Then open `supabase/migrations/20270102_security_storage_claims.sql`.
5. Paste and run that migration once.

The migration creates the private `item-photos` storage bucket and policies. Do not make this bucket public.

## 4. Assign the first administrator

After signing up with your intended admin email, find that user's profile in SQL Editor and run the following query after replacing the email:

```sql
update public.profiles
set role = 'admin'
where id = (
  select id from auth.users
  where email = 'YOUR_ADMIN_EMAIL'
);
```

Only run this from the trusted Supabase SQL Editor. Do not add admin-role selection to the public signup form.

## 5. Run the app

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite. Use a real test account to verify signup, login, report submission, admin review, claim submission and notifications.

## Current workflow notes

- New reports are created with `pending` status. An administrator must approve them before they appear in the public finder.
- Only active found-item reports can receive ownership claims.
- Claims are private to the claimant and report owner.
- The owner reviews claims through the secure `review_claim` database function.
- Administrators get an Admin panel link after login. They can review pending reports, approve and publish them, or reject them through the secure `review_report` database function.
- Only the administrator account assigned in Step 4 can access moderation. The browser UI check is for navigation only; database functions and Row Level Security enforce authorization.
- Item photos are stored in a private bucket. Signed URLs are used for permitted reads.
- Never share the service-role key, database password, or a user's private claim details.

## Troubleshooting

- If the app says Supabase is not configured, check the exact variable names in `.env.local` and restart Vite.
- If signup works but login does not immediately, check whether email confirmation is enabled in Supabase Auth and confirm the signup email.
- If photo upload fails, verify the migration ran and that the selected image is JPEG, PNG or WebP and no larger than 5 MB.
- If a new report does not appear in the finder, check its status in the Supabase `reports` table. Pending reports are intentionally hidden.
