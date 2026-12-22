# Admissions Database Setup

The application code uses Supabase for private admissions records and document
storage. The website confirms registration after the applicant, application,
and applicable documents are saved, and reports email notification separately.

## Required configuration

Configure these values in GitHub Codespaces Secrets or the production hosting
environment:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_SECRET_KEY` (server-only)
- `EMAILJS_SERVICE_ID` (server-only)
- `EMAILJS_TEMPLATE_ID` (server-only)
- `EMAILJS_PUBLIC_KEY` (server-only)
- `EMAILJS_PRIVATE_KEY` (server-only)

Set `NEXT_PUBLIC_SUPABASE_URL` to
`https://dlswgmxfntmlpgcavgxv.supabase.co` and use the matching project's
public anon key and server-only service role key. The URL in the current
development environment does **not** match this project; do not run the
verifier or apply migrations against it until the configuration is corrected.
The deployment environment must be checked separately. Restart/redeploy after
changing variables, including the public browser variables.

Never add a service-role or Supabase secret key to a `NEXT_PUBLIC_` variable,
browser code, or a committed file. The service key is used only by the
admissions Route Handler and bypasses Row-Level Security.
The admissions Route Handler sends EmailJS template parameters `to_email`,
`subject`, `message`, and `reference_number` after saving the application.
Configure the EmailJS template's recipient as `greencentrewebsite@gmail.com`
(or `{{to_email}}`), its subject as `{{subject}}`, and its body to include
`{{message}}`. Set up and verify the EmailJS email service, allow non-browser
API requests with the private key, and keep the private key server-side. The
message contains applicant details; restrict access to the receiving mailbox.

## Supabase setup

1. In the Supabase dashboard, select project `dlswgmxfntmlpgcavgxv`. Inspect
  the admissions tables and the `documents` bucket, and take a backup before
  applying SQL. If the seven base admissions tables and bucket already exist,
  verify their structure and policies match the base migration before applying
  only the follow-up migration. If any existing object conflicts or has an
  incompatible structure, stop and review it; do not reset or overwrite data.
  The base migration is for a fresh admissions schema and intentionally stops
  if a `documents` bucket exists.
2. Review [`20261125000000_admissions.sql`](./supabase/migrations/20261125000000_admissions.sql).
  If the admissions schema and bucket are absent, open **SQL Editor > New
  query**, paste the entire file, and run it once. Its transaction
  creates the seven tables, reference data, RLS, a private `documents` bucket,
  and a restrictive Storage policy. Do not also run the historical
  [`ADMISSIONS_SCHEMA.sql`](./ADMISSIONS_SCHEMA.sql) or
  [`STORAGE_POLICIES.sql`](./STORAGE_POLICIES.sql).
3. Then paste and run the entire
  [`20261126000000_registration_admin.sql`](./supabase/migrations/20261126000000_registration_admin.sql)
  in the same SQL Editor. It extends applications, creates the administrator
  allowlist and audit table, and installs server-only transactional functions.
  This follow-up migration can be rerun against the matching base schema.
4. If using the Supabase CLI instead, verify that it is linked to this same
  project and review pending migrations before running `supabase db push`.
  Choose either the CLI or SQL Editor, not both. SQL Editor execution does not
  record the migration in CLI history; before any later CLI push, reconcile the
  migration history only after verifying each full migration succeeded:

  ```bash
  supabase migration repair --status applied 20261125000000
  supabase migration repair --status applied 20261126000000
  ```
5. Confirm the bucket is private and inspect all Storage policies in the
  Dashboard. The migration's restrictive policy blocks `anon` and
  `authenticated` access to its objects even when other permissive policies
  exist; server-side service credentials bypass RLS.
6. Add the matching Supabase and EmailJS settings to the server environment,
  restart the development server, and do not paste secrets into chat or source.

## Registration administrator setup

1. Create an individual administrator in **Authentication > Users** in the
   same Supabase project. Use a strong password and the project's email
   confirmation settings. Copy the user's Auth UUID.
2. In the SQL Editor, replace the placeholder with that UUID and run:

   ```sql
   INSERT INTO public.registration_admins (user_id)
   VALUES ('<AUTH_USER_UUID>'::uuid)
   ON CONFLICT (user_id) DO NOTHING;
   ```

3. Sign in at `/admin/registrations`. Accounts not on this allowlist cannot
   access the data, even if they can sign in. To revoke access, a project
   administrator can delete that user's row from `registration_admins`.

The browser never receives the service key. Authenticated API requests verify
the Supabase user and allowlist before server-side privileged access. Direct
browser reads and writes to admissions records remain denied. Admin status,
manual payment changes and notes are recorded in `registration_audit_log`;
email retries are recorded there too. Document links are private, expire after
60 seconds and should not be shared. Date filtering is in UTC.

## Verify the deployed state

Run the read-only verification:

```bash
npm run verify:database
```

The script checks table availability, exact programme and postgraduate
reference data, and the private documents bucket when the available key can
inspect it. It does not create, update, upload, or delete applicant data.
RLS and Storage policy definitions must be confirmed in the Supabase Dashboard
or with this read-only SQL:

```sql
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN (
    'programmes',
    'postgraduate_specializations',
    'applicants',
    'academic_backgrounds',
    'completed_programmes',
    'applications',
    'application_documents',
    'registration_admins',
    'registration_audit_log'
  )
ORDER BY tablename;

SELECT schemaname, tablename, policyname, roles, cmd, qual, with_check
FROM pg_policies
WHERE (schemaname = 'public' AND tablename IN (
    'programmes',
    'postgraduate_specializations',
    'applicants',
    'academic_backgrounds',
    'completed_programmes',
    'applications',
    'application_documents',
    'registration_admins',
    'registration_audit_log'
  ))
  OR (schemaname = 'storage' AND tablename = 'objects');
```

## Submission behavior

The endpoint validates the form and file signatures, uploads to random private
paths, then saves all database records and assigns the reference in one
transaction. A random retry key (not applicant data) is retained in browser
local storage until success; retries with the same details reuse the committed
application. After an uncertain response, retry with the same information and
document. A different payload with the same key is rejected; contact the school
before submitting again. A lost database response can leave an unreferenced
private upload; an administrator should reconcile object paths with
`application_documents` before removing any orphan, never blindly delete files.

EmailJS dispatch occurs after the database commit. Failed or unconfigured
notifications are recorded without invalidating the application; retry them
from the dashboard after configuration. A timeout can leave delivery uncertain:
check the provider before retrying to avoid duplicate emails. The confirmation
screen only says the school was forwarded the information when EmailJS accepts
the request.

When the database tables, bucket, or server key are missing, the endpoint
returns an error and does not show a successful confirmation. The registration workflow must not be considered operational until end-to-end
testing has been performed against an isolated test environment with matching
schema and settings, including an authorized and unauthorized account,
document privacy, email success/failure, and manual payment updates. Do not
insert fake applicants into production.
