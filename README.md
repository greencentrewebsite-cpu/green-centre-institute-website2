# Green Centre Institute of Natural Medicine

The official website built with Next.js, TypeScript, Supabase, and Tailwind CSS.

## Current Status

The website includes the approved navigation, five official programme pages,
the approved institutional pages, a single-page registration form, and an
Events page with an authenticated Supabase-backed admin interface. The
registration endpoint confirms an application after its records are saved and
reports the school email notification separately.

The current environment points to a different Supabase project than the
requested admissions project. The admissions migrations have not been applied
to the requested project in this session. See
[`ADMISSIONS_SETUP_GUIDE.md`](./ADMISSIONS_SETUP_GUIDE.md) for the required
manual setup and verification steps.

## Quick Start

### Development

Install dependencies and run the local development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3100](http://localhost:3100). Other commands:

```bash
npm run lint       # Check code style
npm run typecheck  # Check TypeScript
npm run build      # Production build
npm run verify:database # Read-only Supabase verification
```

### Admissions Database Setup

Follow [`ADMISSIONS_SETUP_GUIDE.md`](./ADMISSIONS_SETUP_GUIDE.md). Do not
configure the Supabase service-role key as a public environment variable or
commit it to the repository.

## Navigation Structure

Main navigation (7 items in order):
1. Home
2. Management
3. About Us (dropdown: Who We Are, Our Mission, Our Vision, Our Approach, Our Anthem, Events)
4. Affiliates
5. Gallery
6. Programmes (dropdown)
7. Contact Us

Services has been removed from the navigation and website.

## Programmes

Five official programme categories:
1. BASIC PROFESSIONAL CERTIFICATE PROGRAM IN NATURAL MEDICINE AND TCM
2. DIPLOMA IN NATURAL AND COMPLEMENTARY MEDICINE
3. DEGREE PROGRAM (B.SC IN PUBLIC HEALTH AND COMPLEMENTARY MEDICINE)
4. POSTGRADUATE PROGRAMS
5. OTHER CERTIFICATES PROGRAMS (Proficiency)

Each programme has a dedicated page with links to the registration form.

## Registration & Admissions

The admissions system supports:
- Five official programme categories with different routes
- One-step collection of required applicant details
- Programme-specific O-Level subjects, grades, routes, and relevant certificates
- Server-side validation and private Supabase Storage uploads
- Unique application references generated after the application record is saved
- Independent programme WhatsApp invitations and payment actions after success
- Payment details and receipt confirmation through the official school WhatsApp
- Row-Level Security (RLS) policies that deny public access to applicant data
- Server-side EmailJS notification to the school after the application is saved
- An allowlisted registration admin dashboard at `/admin/registrations`, with
  manual payment verification, audit records, and notification retry

**Current Status:**
- Registration and Events SQL are maintained locally and must be applied to the
  connected Supabase project.
- Runtime submission requires a server-only service role key; EmailJS requires
  separate configuration. Live persistence/email cannot be confirmed until
  the target project and credentials are configured and tested.

## Database

The local Supabase schemas define:

**Admissions tables in the [versioned migration](./supabase/migrations/20261125000000_admissions.sql):**
- `programmes` - 5 official programme categories
- `postgraduate_specializations` - Postgraduate programme options
- `applicants` - Applicant personal information
- `academic_backgrounds` - Previous qualifications
- `completed_programmes` - History of completed Institute programmes
- `applications` - Applications and their unique references
- `application_documents` - Document metadata and storage paths

The [registration admin migration](./supabase/migrations/20261126000000_registration_admin.sql)
adds `registration_admins` and `registration_audit_log`, notification and
manual payment status, and transactional submission and admin functions.

**Events tables in [`EVENTS_SCHEMA.sql`](./EVENTS_SCHEMA.sql):**
- `events` - Draft, published, ongoing, unpublished, and completed events
- `event_admins` - Explicit allowlist of authenticated event administrators

**Security:**
- Row-Level Security (RLS) enabled on all tables
- Applicant data is inaccessible to public and authenticated browser clients
- Applicant documents use a private Storage bucket and server-only access
- Event flyers use a private bucket with policies limited to authorized admins
  and flyers attached to public events

**Status:**
- SQL and Storage setup must be applied to Supabase by an authorized project
  administrator. Refer to [`ADMISSIONS_SETUP_GUIDE.md`](./ADMISSIONS_SETUP_GUIDE.md)
  and [`EVENTS_SETUP_GUIDE.md`](./EVENTS_SETUP_GUIDE.md).

The site now requires a Next.js server-capable hosting provider. GitHub Pages
static hosting cannot run the application APIs. See
[`GITHUB_PAGES_DEPLOYMENT.md`](./GITHUB_PAGES_DEPLOYMENT.md) for the updated
deployment note.

## Contact Us

The Contact Us page includes:
1. Email and WhatsApp contact options
2. Inquiry form
3. AI Agent chatroom (requires OPENAI_API_KEY)

**AI Agent Configuration:**

Set `OPENAI_API_KEY` in the server environment (or `.env.local`, which is ignored by git):

```bash
OPENAI_API_KEY=sk-...
```

Optionally set:
```bash
OPENAI_MODEL=gpt-4o-mini  # Default model
```

**Important:** Use the `OPENAI_API_KEY` without the `NEXT_PUBLIC_` prefix - it's server-only.

The AI agent provides instant responses to common questions about Green Centre programmes, admissions, and general inquiries. When the agent cannot help, visitors can contact:

- Email: greencentrewebsite@gmail.com
- Phone/WhatsApp: 09168276872

## Project Structure

```text
src/
  app/              App Router pages and routes
    admissions/     Registration and application routes
    about-us/       About Us pages (6 sections)
    programmes/     Programme pages (5 categories)
    gallery/        Photo gallery
    management/     Management page (placeholder)
    affiliates/     Affiliates page (12 organizations)
    contact-us/     Contact and AI agent
    api/            Server-side API routes
      chat/         AI chatroom endpoint
      admissions/   Server-side application submission
  components/       Shared components (navigation, footer, etc.)
  lib/              Shared utilities and data
    supabase.ts     Supabase client configuration
    programmes.ts   Programme definitions (5 categories)
    registration-validation.ts  Form validation rules
```

## Environment Variables

**Public (can be in browser):**
```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
```

**Private (server-only, never expose to browser):**
```
SUPABASE_SERVICE_ROLE_KEY    (required for application submission)
OPENAI_API_KEY               (Optional: for AI agent)
```

## Key Design Decisions

1. **Five Programmes:** Master's and Doctorate are together under "Postgraduate Programs", not separate categories.

2. **Flexible Document Requirements:** Each programme specifies which documents are required. Basic programme requires no academic certificates.

3. **Application Reference:** A unique reference is assigned after the initial
   application record is saved. Confirmation is returned only after all
   required records and documents are persisted.

4. **RLS Model:** Public and authenticated clients cannot access private
   applicant or application records.

5. **Storage Security:** Documents are stored in a private bucket and uploaded
   only by the server-side application endpoint.

6. **Service-Role Key:** Used only on the server (in API routes) for creating applicants and managing applications. Never exposed to browser.

7. **Affiliates:** The page uses responsive cards. Six low-quality poster crops
   are represented by neutral placeholders pending clearer originals; the
   listing does not imply endorsement or accreditation.

## Known Limitations

- Database deployment, private bucket creation, and server secret configuration
  require an authorized Supabase administrator.
- End-to-end application persistence and uploads cannot be verified until that
  deployment is complete.
- Live admissions administrator authorization and notification retries need
  end-to-end verification after deployment.
- Payment verification remains manual; no payment gateway is integrated.

## Development Notes

### Route Ownership (Old)
The README previously listed route ownership. This is deprecated - coordinate via pull requests and discussions.

### Services Removed
Services has been completely removed from:
- Main navigation
- Footer links
- Homepage links
- All internal references

If you find a Services link, it's a bug - please report it.

### Design System
- Colors: Lemon Green (#B7D832), Deep Lemon Green (#829F18), Soft Lemon Green
  (#F1F7D8), Very Light Green (#F8FBEF), White (#FFFFFF), Dark Text (#17210B)
- Font: System sans-serif stack
- Layout: Responsive, mobile-first
- Accessibility: Keyboard navigation, visible focus states, reduced-motion support

## Testing

### Automated checks

```bash
npm run lint
npm run typecheck
npm run build
node --test scripts/test-admissions.cjs
npm run verify:database
```

The database verifier is read-only. Until Supabase schema, private Storage, and
server credentials are configured, it is expected to report missing resources;
do not treat that result as a successful admissions deployment.

## Support

For questions about:
- **Local setup:** See [QUICK_START.md](./QUICK_START.md)
- **Supabase setup and verification:** See
  [ADMISSIONS_SETUP_GUIDE.md](./ADMISSIONS_SETUP_GUIDE.md)
- **Admissions schema and Storage policy:** See the
  [versioned migration](./supabase/migrations/20261125000000_admissions.sql)

## Attribution

Built by Copilot with Supabase, following comprehensive corrections and Phase 6 database preparation.

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>

