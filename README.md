# Green Centre Institute of Natural Medicine

The official website built with Next.js, TypeScript, Supabase, and Tailwind CSS.

## 🎯 Current Status

**Phase 6 COMPLETE:** Website structure corrected, database schema prepared, deployment documentation ready.

- ✅ Navigation structure corrected (7 items, Services removed, Management added)
- ✅ About Us corrected (5 pages with official Green Centre Academy Anthem)
- ✅ All 5 programme pages implemented and working
- ✅ Database schema prepared (7 tables, RLS policies, storage policies)
- ✅ Build passes with zero TypeScript errors
- ⏳ **Phase 7 READY:** Application submission API awaiting implementation
- ⏳ **Database deployment:** Awaiting owner to run DEPLOYMENT_INSTRUCTIONS.md

**For comprehensive status, see:**
- [PHASE_6_COMPLETION_SUMMARY.md](./PHASE_6_COMPLETION_SUMMARY.md) - Everything accomplished
- [PHASE_7_IMPLEMENTATION_GUIDE.md](./PHASE_7_IMPLEMENTATION_GUIDE.md) - Next steps
- [DEPLOYMENT_INSTRUCTIONS.md](./DEPLOYMENT_INSTRUCTIONS.md) - Database deployment guide

## Quick Start

### Development

Install dependencies and run the local development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Other commands:

```bash
npm run lint       # Check code style
npm run typecheck  # Check TypeScript
npm run build      # Production build
```

### Database Deployment (Owner Action)

Follow [DEPLOYMENT_INSTRUCTIONS.md](./DEPLOYMENT_INSTRUCTIONS.md) to deploy the Supabase database schema in 4 phases.

### Application Submission (Phase 7)

After database deployment, implement [PHASE_7_IMPLEMENTATION_GUIDE.md](./PHASE_7_IMPLEMENTATION_GUIDE.md) to connect the registration form to the database.

## Navigation Structure

Main navigation (7 items in order):
1. Home
2. Affiliate
3. Programmes
4. Gallery
5. Management
6. About Us (dropdown: Our Anthem, Who We Are, Our Vision, Our Mission, Our Goal)
7. Contact Us

Services has been removed from the site.

## Programmes

Five official programme categories:
1. Basic Professional Certificate Program in Natural Medicine and TCM
2. Diploma in Natural and Complementary Medicine
3. Degree Program (B.Sc in Public Health and Complementary Medicine)
4. Post Graduate Programs
5. Other Certificates Programs (Proficiency)

Each programme has a dedicated page with links to the registration form.

## Registration & Admissions

The admissions system supports:
- Five official programme categories with different routes
- Comprehensive personal and academic background information
- Programme-specific document requirements
- Private document storage (Supabase Storage)
- Unique application references (GCI-YYYY-XXXXXXX)
- Row-Level Security (RLS) policies

**Current Status:**
- ✅ Registration form UI complete (all 5 programmes)
- ✅ Client-side validation implemented
- ✅ Database schema prepared
- ❌ Application submission API NOT YET implemented (Phase 7)
- ❌ Document upload NOT YET implemented (Phase 7)

## Database

The Supabase database schema is prepared in [ADMISSIONS_SCHEMA.sql](./ADMISSIONS_SCHEMA.sql) and includes:

**7 Tables:**
- `programmes` - 5 official programme categories
- `applicants` - Applicant personal information
- `academic_backgrounds` - Previous qualifications and experience
- `completed_programmes` - History of completed programmes
- `applications` - Application submissions with unique references
- `application_documents` - Document metadata and storage paths
- `postgraduate_specialisations` - Postgraduate programme options

**Security:**
- Row-Level Security (RLS) enabled on all tables
- Private storage bucket for applicant documents
- Storage policies block unauthorized access
- Anonymous users can submit applications but cannot read data

**Status:**
- ✅ Schema syntax verified (PostgreSQL parsing passes)
- ✅ RLS policies defined
- ❌ Tables NOT yet created in Supabase (awaiting owner deployment)

See [DEPLOYMENT_INSTRUCTIONS.md](./DEPLOYMENT_INSTRUCTIONS.md) for deployment steps.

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
    about-us/       About Us pages (5 sections)
    programmes/     Programme pages (5 categories)
    gallery/        Photo gallery
    management/     Management page (placeholder)
    affiliates/     Affiliates page (12 organizations)
    contact-us/     Contact and AI agent
    api/            Server-side API routes
      chat/         AI chatroom endpoint
      admissions/   Application submission (Phase 7)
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
SUPABASE_SERVICE_ROLE_KEY    (Phase 7: required for application submission)
OPENAI_API_KEY               (Optional: for AI agent)
```

## Key Design Decisions

1. **Five Programmes:** Master's and Doctorate are together under "Post Graduate Programs", not separate categories.

2. **Flexible Document Requirements:** Each programme specifies which documents are required. Basic programme requires no academic certificates.

3. **Application Reference Format:** `GCI-YYYY-XXXXXXX` generated only after successful database save.

4. **RLS Model:** Anonymous users can only INSERT new applications; they cannot SELECT/READ any data.

5. **Storage Security:** Private bucket for documents with policies blocking unauthorized reads. Access controlled via authenticated API routes (Phase 7).

6. **Service-Role Key:** Used only on the server (in API routes) for creating applicants and managing applications. Never exposed to browser.

7. **Affiliate Navigation:** Clicking an affiliate name navigates to the Gallery page and displays that affiliate's photographs (supports all 12 affiliates).

## Known Limitations

- Application submission API not yet implemented (Phase 7)
- Database tables not yet created in Supabase (awaiting owner deployment)
- No admin interface for reviewing applications (Phase 8)
- No payment processing (expressly excluded)
- No duplicate submission prevention at database level (API-enforced)
- AI agent has per-process request limits (not shared across instances)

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
- Colors: Green (#2d5016), White (#ffffff), Red (accent), Faded-green backgrounds
- Font: System sans-serif stack
- Layout: Responsive, mobile-first
- Accessibility: Keyboard navigation, visible focus states, reduced-motion support

## Testing

### Build & Lint
```bash
npm run build    # Must pass
npm run lint     # Must pass
npm run typecheck # Must pass (zero errors)
```

### Manual Testing
- [ ] Navigation works (7 items, correct order)
- [ ] All 5 programme pages display correctly
- [ ] Registration form validates input
- [ ] All dropdown sections work
- [ ] Affiliate logos display correctly
- [ ] Contact Us page loads
- [ ] AI agent responds (if OPENAI_API_KEY set)

### Phase 7 Testing (After Implementation)
- [ ] Application submission saves to database
- [ ] Documents upload to private storage
- [ ] Application reference generated and displayed
- [ ] All 5 programme submission flows work
- [ ] Verification queries show saved data

## Support

For questions about:
- **Setup:** See [DEPLOYMENT_INSTRUCTIONS.md](./DEPLOYMENT_INSTRUCTIONS.md)
- **Phase 7 Implementation:** See [PHASE_7_IMPLEMENTATION_GUIDE.md](./PHASE_7_IMPLEMENTATION_GUIDE.md)
- **Project Status:** See [PHASE_6_COMPLETION_SUMMARY.md](./PHASE_6_COMPLETION_SUMMARY.md)
- **Troubleshooting:** See [DEPLOYMENT_INSTRUCTIONS.md](./DEPLOYMENT_INSTRUCTIONS.md#troubleshooting)

## Attribution

Built by Copilot with Supabase, following comprehensive corrections and Phase 6 database preparation.

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>

