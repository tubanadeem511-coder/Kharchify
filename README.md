# Kharchify

Kharchify is a personal expense management application built with React,
TypeScript, Vite, Tailwind CSS v4, and Supabase. It uses a dark emerald visual
theme and defaults to Pakistani Rupees (PKR).

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- A Supabase project for live authentication and database access

## Supabase project setup

1. Create a project at [supabase.com/dashboard](https://supabase.com/dashboard).
2. In **Project Settings → API**, copy the **Project URL** and the
   **Publishable key** (or the legacy `anon` key). These are intended for
   browser clients when Row Level Security is enabled. Never use a service-role
   or secret key in this app.
3. In **Authentication → Providers → Email**, enable the Email provider.
   Supabase email/password authentication is used; passwords are never stored
   by Kharchify.
4. In **Authentication → URL Configuration**, set the local Site URL to
   `http://localhost:5173` and add these Redirect URLs:
   - `http://localhost:5173/auth/callback`
   - `http://localhost:5173/reset-password`
5. To require verified email addresses, leave email confirmation enabled in
   the Email provider settings. Signup then displays a confirmation message;
   the confirmation link returns to `/auth/callback`.

### Configure the database

Run the initial migration once for the project:

1. Open **SQL Editor** in the Supabase dashboard.
2. Open `supabase/migrations/001_initial_schema.sql` in this repository and
   copy its complete contents.
3. Paste the SQL into a new SQL Editor query and select **Run**.
4. Confirm `profiles`, `categories`, and `expenses` appear under
   **Table Editor**. RLS is enabled on each table by the migration.

The migration creates a profile automatically when an auth user is created,
applies owner-based row policies, and uses a composite foreign key to prevent
expenses from referencing another user's category. Expense amounts use
PostgreSQL `numeric(12,2)`.

## Expense dashboard

After signing in, `/app` loads the authenticated user's categories and expenses
from Supabase. RLS and explicit user filters keep those queries scoped to that
account. The dashboard calculates today's, this month's, and all-time totals
from the expense rows and displays amounts in PKR.

Create a category before adding an expense. Add, edit, and delete expenses from
the history section. Category names are unique per user, and a category can
only be deleted when no expenses reference it; the database foreign key also
enforces that restriction.

## Configure local environment

Copy `.env.example` to `.env.local` in the project root and fill in the values:

```dotenv
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
```

Find both values in **Project Settings → API** in the Supabase dashboard.
`VITE_SUPABASE_ANON_KEY` accepts the current publishable key as well as the
legacy anon key. These browser credentials are not service-role secrets; keep
RLS enabled. Never use a service-role or secret key in a `VITE_` variable.
`.env.local` is excluded by `.gitignore`. Restart Vite after changing
environment values.

## Run and manually test authentication

```sh
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

- `/signup` creates an account using a name, email, and password. If email
  confirmation is enabled, follow the message sent to that email.
- `/login` signs in with email and password. Supabase persists the session in
  the browser and restores it on reload.
- `/forgot-password` sends a reset email. Open its link in the same local app
  origin to set a new password at `/reset-password`.
- `/app` is protected and redirects signed-out visitors to `/login`.
- Use **Sign out** on `/app` to end the session.

Live authentication cannot be tested until a real Supabase project has been
configured in `.env.local` and the migration and redirect settings have been
applied.

## Kharchify reports

The protected `/reports` route summarizes the signed-in user's expense rows.
Choose a preset period or a custom date range to update statistics and charts.
CSV and JSON downloads contain only expenses in the selected range. CSV text
fields are escaped, and formula-like text is neutralized before spreadsheet
software can interpret it.

The dashboard expense history also supports text search across titles, notes,
and category names, plus a category filter.

## Progressive Web App

The production build includes a web app manifest, PNG install icons, an Apple
touch icon, and a service worker. It precaches the app shell and static assets;
Supabase requests and user records are not cached for offline use. If the
network connection drops while the app is open, Kharchify displays an offline
notice. Expense creation, authentication, and cloud synchronization require a
network connection; changes are not queued or saved offline.

After installing a production build on a supported browser:

- **Chrome / Edge desktop:** use the install icon in the address bar or the
  browser menu's **Install Kharchify** action.
- **Android:** open the site in Chrome and choose **Install app** or
  **Add to Home screen**.
- **iOS / iPadOS:** open the site in Safari, tap **Share**, then **Add to Home
  Screen**.

Service worker updates activate automatically; the new version is used after
the browser completes its update and reload cycle.

## Deploy to Vercel

Deployment is a manual action performed by the project owner. No deployment,
hosting account connection, or remote setting changes are performed by this
project workflow.

1. Install dependencies and verify a local production build:

   ```sh
   npm install
   npm run build
   ```

2. Import the project into Vercel using your own account, or deploy it using
   Vercel CLI after you have authenticated:

   ```sh
   npx vercel
   ```

   Confirm the detected framework is **Vite**. The build command is
   `npm run build` and the output directory is `dist`.
3. In the Vercel project settings, add these environment variables for
   **Production**, **Preview**, and **Development** as needed:

   - `VITE_SUPABASE_URL` — the Supabase project URL.
   - `VITE_SUPABASE_ANON_KEY` — the Supabase publishable key or legacy anon
     key. Do not enter a service-role key or database password.

   Redeploy after changing variables; Vite embeds them at build time.
4. In Supabase **Authentication → URL Configuration**, set the Site URL to
   your production domain and add exact redirect URLs for
   `https://your-domain/auth/callback` and
   `https://your-domain/reset-password`. Add local and preview URLs only when
   you intend to use them.
5. Apply `supabase/migrations/001_initial_schema.sql` in the Supabase SQL
   Editor if it has not already been applied.
6. Confirm the deployed site's `/login`, `/signup`, `/app`, and `/reports`
   routes load. The included `vercel.json` rewrites SPA paths to the Vite entry
   point. Test authentication, database access, installability, and offline
   fallback in the deployed browser.

Do not commit `.env.local` or put Supabase service-role/secret values in
frontend environment variables. Only the publishable/anon key is intended for
the browser, with RLS enabled in Supabase.

## Available scripts

- `npm run dev` starts the local development server.
- `npm run build` type-checks and creates the production build.
- `npm run preview` serves the production build locally.
- `npm run lint` runs Oxlint.
