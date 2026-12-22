# Admissions Database

This file is the current index for admissions setup. Older generated setup and
completion reports in the repository describe an earlier schema and must not be
used as deployment instructions or proof that Supabase is configured.

## Canonical files

- [Versioned admissions migration](./supabase/migrations/20261125000000_admissions.sql):
  seven-table schema, reference data, RLS, and private document storage.
  The older SQL files are historical references and must not also be deployed.
- [Registration admin migration](./supabase/migrations/20261126000000_registration_admin.sql):
  transactional submissions, idempotency, administrator allowlist, payment
  status, notification tracking and audit history.
- [`scripts/verify-database.ts`](./scripts/verify-database.ts): read-only
  connection, schema, reference data, and bucket checks.
- [`ADMISSIONS_SETUP_GUIDE.md`](./ADMISSIONS_SETUP_GUIDE.md): environment
  configuration, manual Supabase setup, verification, and current limitations.
- [`EVENTS_SCHEMA.sql`](./EVENTS_SCHEMA.sql): Events records, administrator
  allowlist, RLS, and private flyer storage policies.
- [`EVENTS_SETUP_GUIDE.md`](./EVENTS_SETUP_GUIDE.md): admin provisioning and
  Events deployment steps.
- [`QUICK_START.md`](./QUICK_START.md): local development and setup commands.

Run the verifier with:

```bash
npm run verify:database
```

It does not write or delete data. Row-Level Security and Storage policies must
also be inspected in the Supabase Dashboard; an API connection alone cannot
prove that those policies are correct.

## Current deployment status

The configured environment points to a different project from the requested
Supabase project; its read-only results do not establish the target's state.
The migrations have not been applied to the requested project by this change. Real
admissions submissions require the manual setup in the canonical guide, the
server-only `SUPABASE_SERVICE_ROLE_KEY`, and EmailJS configuration.

The service-role key must never be exposed in client code or committed. No
public API or AI Agent endpoint may read applicant records or private documents.

## Deferred

- Supabase schema and bucket deployment, pending an authorized project
  administrator.
- Verification of the deployed RLS and Storage policies.
- End-to-end persistence and private upload testing, pending the deployment
  and server-only credentials.
- End-to-end Events admin authorization, uploads, and public visibility checks,
  pending database schema and admin user provisioning.
- Applicant payment verification and formal admission approval, which remain
  manual and are not represented as automated features.
