# Events Setup

The public Events page and the `/admin/events` interface use the existing
Supabase project. Event changes are not stored in a visual-only dashboard.

## Database and secure flyer storage

1. In the Supabase Dashboard for the intended project, open **SQL Editor**.
2. Review and apply [`EVENTS_SCHEMA.sql`](./EVENTS_SCHEMA.sql). It creates the
   Events table, authenticated administrator allowlist, row-level policies,
   private `event-flyers` bucket, and flyer policies without dropping data.
3. Ensure the Email provider is enabled in Supabase Auth and create or select
   an administrator account.
4. Copy that account's Auth user UUID and run:

   ```sql
   INSERT INTO public.event_admins (user_id)
   VALUES ('<AUTH_USER_UUID>')
   ON CONFLICT (user_id) DO NOTHING;
   ```

Only users explicitly added to `event_admins` can create, edit, publish,
unpublish, complete, or delete events. The Auth session token is checked on
server requests, and database/storage RLS remains the final authorization
boundary.

## Public event behavior

- Draft and unpublished events are never returned by the public endpoint.
- Published and ongoing events appear under Upcoming or Ongoing based on their
  status and date/time.
- Completed events and published events whose start date has passed appear
  under Past Events.
- Flyers are stored in the private bucket and served through a no-cache server
  route after re-checking that the event is published, ongoing, or completed.
  Draft and unpublished flyer requests return not found.

The public Events page is `/about-us/events`. Events is a submenu under About
Us, not a main navigation item.

## Required environment

Configure these on the Next.js server host:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Events management uses Supabase Auth and user-scoped RLS; it does not expose a
service-role key to the browser. The admissions submission and email settings
are described in [`ADMISSIONS_SETUP_GUIDE.md`](./ADMISSIONS_SETUP_GUIDE.md).

## Hosting

The application requires a Next.js server-capable host. Static hosting such as
GitHub Pages cannot execute the Events, admissions, or upload Route Handlers.
The deployment provider must supply the environment variables above and support
Next.js App Router Route Handlers.
