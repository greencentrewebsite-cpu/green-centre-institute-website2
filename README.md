# Green Centre Institute of Natural Medicine

The official website foundation, built with Next.js, TypeScript, and Tailwind CSS.
The site includes shared structure, programme pages, and an admissions
application preview. Live application submission remains unavailable until
institute policies and backend services are configured.

## Getting started

Install dependencies and run the local development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Other checks:

```bash
npm run lint
npm run typecheck
npm run build
```

## Route ownership

Routes are kept in separate App Router folders so both developers can work in
parallel without editing each other's page files.

| Owner | Routes |
| --- | --- |
| Sarzy | `/`, `/gallery` |
| Nuel | `/about-us`, `/services`, `/affiliates`, `/contact-us` |
| Nuel | `/programmes`, `/programmes/basic`, `/programmes/diploma`, `/programmes/bsc` (legacy alias: `/programmes/bsc-degree`), `/programmes/masters`, `/programmes/doctorate` |
| Nuel | `/admissions`, `/admissions/registration`, `/admissions/status` |

`src/app/layout.tsx`, `src/app/globals.css`, and the components in
`src/components/` are shared. Coordinate before changing these shared surfaces.
Each page owner should make page-specific changes within their route folder and
reuse the shared layout and components. Homepage and gallery are placeholders
only; their final design, event displays, and promotional sliders belong to Sarzy.

## Shared design and component conventions

- Keep the identity green, white, and red, with faded-green page backgrounds,
  navy-green navigation, and restrained red accents. Shared tokens and global
  layout styles live in `src/app/globals.css` (Tailwind CSS v4).
- Use the system sans-serif font stack and the shared content width, spacing,
  responsive breakpoints, and reduced-motion behavior defined there.
- `SiteNavigation` and `SiteFooter` are rendered by the root layout and share
  their link data from `src/lib/site-navigation.ts`. Extend that source when
  routes are added; do not duplicate navigation lists in page components.
- The right-aligned three-dot navigation control is keyboard-operable and
  includes accessible labels and expanded state. Keep shared components
  semantic, responsive, and accessible, including visible focus states.
- Reuse `PagePlaceholder` only for routes awaiting content. Replace it with
  route-owned content when development begins; do not add unverified
  institutional claims or details.
- Respect `prefers-reduced-motion`. Add scrolling announcements or sliders
  only with approved content and coordinate shared behavior with Sarzy.
- The registration route has a five-step client experience and matching
  server-side input validation. An academic certificate and passport
  photograph are required (PDF/JPG/PNG for the certificate; JPG/PNG for the
  photograph; 10 MB maximum each). Applications remain unavailable: there is
  no application database or secure private document storage, and the submit
  control is disabled. Uploaded files remain in the browser only.
- Programme cards and detail pages use shared programme data. Their Register
  links pass the programme ID to the existing registration preview. The
  Master's and Doctorate durations and individual entry requirements await
  institute confirmation.
- Programme-specific WhatsApp invitation URLs are held in a server-only module.
  The URLs are not shown on public pages or returned by the registration API.
  They must only be released after an application is saved, manual payment is
  completed, and an administrator verifies payment and approves access. The
  database, payment-verification, and authenticated approval workflow are not
  connected, so invitations are not currently released. The Doctorate
  invitation is not available yet.
- Application references use a secure UUID-based format but must only be
  issued after persistence succeeds; the configured database must also enforce
  reference uniqueness.
- Admission qualification criteria still need institute confirmation before
  eligibility decisions can be configured. The Basic qualification is an
  alternative route to Diploma eligibility, not a prerequisite for all
  Diploma applicants.
- Payment remains separate and manual. Payment instructions, receipt
  submission/verification, email notifications, and administration tools are
  not implemented.
- The Contact Us page offers email and WhatsApp drafts and an AI agent. Set
  `OPENAI_API_KEY` in the server environment (or an ignored `.env.local`) to
  enable chat; optionally set `OPENAI_MODEL` (default `gpt-4o-mini`). Never use
  a `NEXT_PUBLIC_` prefix for the key. Visitor messages are sent to OpenAI;
  the chat displays this disclosure and asks visitors not to enter sensitive
  details. Conversations are kept in the current browser session and are not
  automatically forwarded to staff. When the AI is unavailable or unsure,
  visitors can contact the administrative officer by email or phone.
- The chat endpoint has a basic per-process request limit, which is not shared
  across server instances. Configure a shared rate limiter and provider spending
  limits before public deployment. The separate enquiry submission API still
  has no database or administrator notification and returns `503`.

## Project structure

```text
src/
  app/                 App Router pages and global styles
  components/          Shared navigation, footer, and placeholder
  lib/                 Shared site navigation data
```
