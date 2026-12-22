# Green Centre Website Quick Start

## Run locally

```bash
npm run dev
```

Open [http://localhost:3100](http://localhost:3100).

## Check code and database configuration

```bash
npm run lint
npm run typecheck
npm run build
npm run verify:database
```

The database verification script is read-only. It does not create test
applications or upload/delete documents.

## Enable admissions submissions

1. Follow [`ADMISSIONS_SETUP_GUIDE.md`](./ADMISSIONS_SETUP_GUIDE.md).
2. Verify the project URL and deploy the
   [base migration](./supabase/migrations/20261125000000_admissions.sql) and
   [registration admin migration](./supabase/migrations/20261126000000_registration_admin.sql)
   using the guide. The base migration creates the private `documents` bucket.
3. Configure `SUPABASE_SERVICE_ROLE_KEY` as a server-side Codespaces or
   production secret. Never expose it in browser code or commit it.
4. Configure the server-only EmailJS credentials and template described in the
   admissions setup guide.
5. Provision an admin as described in the guide, then run `npm run verify:database`
   and inspect RLS and Storage policies. Verify end-to-end behavior in an
   isolated test environment; do not insert fake production applications.

## Enable Events Management

1. Apply [`EVENTS_SCHEMA.sql`](./EVENTS_SCHEMA.sql) to the same Supabase project.
2. Create an authenticated admin in Supabase Auth and insert that Auth user UUID
   into `public.event_admins` as described in [`EVENTS_SETUP_GUIDE.md`](./EVENTS_SETUP_GUIDE.md).
3. Configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` on
   the Next.js server host.

The currently configured Supabase URL does not match the requested project.
An authorized project administrator must correct the configuration and apply
and verify the migrations.
