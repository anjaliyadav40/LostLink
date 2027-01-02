# LostLink

**LostLink** is a campus-focused lost-and-found web platform for Galgotias University. It combines an illustrative 3D campus journey with a community item finder and administrator-led moderation.

## Project status

The frontend and database workflow are implemented in the repository. The live service is **not ready until the Supabase setup below is completed and verified**. The 3D campus is an illustrative, procedural model, not a surveyed or officially verified digital twin of the university.

## Features

- Scroll-driven Three.js campus experience with campus zones.
- Mobile-responsive navigation and item finder.
- Search active lost/found reports by item, description and location.
- Public report submission without student account creation.
- Public ownership claims for active found-item reports.
- Private contact details stored separately from public report data.
- Admin-only sign-in and moderation of reports and claims.
- Approving a report publishes it; approving a claim resolves its found-item report.
- No demo listings or fabricated community activity.

## Technology

- React + TypeScript
- Vite
- Three.js
- Supabase Auth, Postgres and Row Level Security

## Run locally

Requirements: Node.js 22 or later and npm.

```bash
npm install
npm run dev
```

Create a local `.env.local` file using `.env.example`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY
```

Restart the Vite server after changing environment variables.

To create a production build:

```bash
npm run build
npm run preview
```

## Supabase setup

Follow **[supabase/SETUP.md](supabase/SETUP.md)** and run the SQL files in the exact order documented there:

1. `supabase/schema.sql`
2. `supabase/migrations/20270102_security_storage_claims.sql`
3. `supabase/migrations/20270102_public_no_login.sql`

Then configure the environment variables and create an administrator account as described in the setup guide.

Never put a Supabase service-role key in the frontend or commit real credentials to Git.

## Public workflow

1. A visitor submits a lost/found report and provides at least one private contact method.
2. The report is stored as pending and is not visible in the public finder.
3. An administrator reviews and approves or rejects it.
4. Approved reports appear in the active finder.
5. A visitor can submit an ownership claim against an active found-item report.
6. An administrator reviews the claim. Approval resolves the found-item report.

Contact information is held in separate tables and retrieved through administrator-guarded database functions. LostLink does not currently send automatic email or SMS messages. Moderators must use the contact details in the admin panel to coordinate next steps.

## Current limitations before public launch

- Public report and claim forms do not currently include photo upload.
- CAPTCHA, rate limiting and automated abuse monitoring are not implemented. Add these before opening the service to a large public audience.
- Email/SMS notifications are not automated.
- The campus model is illustrative and should be checked against approved campus references before being described as an accurate map.
- Supabase migrations must be applied to the intended project and tested; code in GitHub alone does not configure the live database.

## Repository layout

```text
src/
  App.tsx                 Main public experience and forms
  AdminPanel.tsx          Admin moderation interface
  auth/                   Supabase authentication context
  engine/                 Three.js campus scene and scroll camera
  lib/                    Database client and service functions
supabase/
  schema.sql              Initial database schema
  migrations/             Security and public no-login workflow
  SETUP.md                Database and administrator setup
.github/workflows/
  build.yml               Automated production build check
```

## Build verification

GitHub Actions runs `npm install` and `npm run build` on pushes to `main`. Check the [Build check workflow](.github/workflows/build.yml) for the latest result.
