# 📚 Green Centre Admissions Database - Documentation Index

**Last Updated**: 2026-11-13  
**Status**: 🟢 Complete & Ready for Deployment  
**Project**: Green Centre Institute Website - Admissions Management System

---

## Start Here 👈

If you're new to this setup, **start with one of these**:

### 🚀 I Want to Deploy Right Now
👉 Read: [**QUICK_START.md**](./QUICK_START.md)
- 4-phase deployment checklist
- Estimated time: 14-21 minutes
- Step-by-step instructions
- Troubleshooting guide

### 📖 I Want Full Details
👉 Read: [**ADMISSIONS_SETUP_GUIDE.md**](./ADMISSIONS_SETUP_GUIDE.md)
- Complete 7-phase deployment guide
- Screenshots guidance
- Verification queries
- Schema diagrams
- Future enhancements

### 📋 I Want the Executive Summary
👉 Read: [**SETUP_COMPLETION_SUMMARY.md**](./SETUP_COMPLETION_SUMMARY.md)
- What was delivered
- Database design details
- Deployment timeline
- What still needs to be done
- Support resources

---

## Documentation Files

### 🎯 Action Items (Run These)

| File | Purpose | Run Command |
|------|---------|-------------|
| [ADMISSIONS_SCHEMA.sql](./ADMISSIONS_SCHEMA.sql) | Database migration | Copy → Supabase SQL Editor → Run |
| [STORAGE_POLICIES.sql](./STORAGE_POLICIES.sql) | Storage RLS config | Copy → Supabase SQL Editor → Run (after bucket created) |
| [scripts/verify-database.ts](./scripts/verify-database.ts) | Verify setup | `npx ts-node scripts/verify-database.ts` |

### 📖 Reference Guides (Read These)

| File | Purpose | Best For |
|------|---------|----------|
| [QUICK_START.md](./QUICK_START.md) | 4-phase deployment checklist | Fast deployment & verification |
| [ADMISSIONS_SETUP_GUIDE.md](./ADMISSIONS_SETUP_GUIDE.md) | Complete step-by-step guide | Detailed understanding & troubleshooting |
| [SETUP_COMPLETION_SUMMARY.md](./SETUP_COMPLETION_SUMMARY.md) | Executive overview | Understanding what's been delivered |

---

## Deployment Phases

### Phase 1: Database Schema (5-10 min)
**File**: [ADMISSIONS_SCHEMA.sql](./ADMISSIONS_SCHEMA.sql)  
**Status**: Ready to execute  
**Contents**: 6 tables, relationships, constraints, indexes, RLS policies, reference data

**Steps**:
1. Go to Supabase console (avafupuzloystdalctbg)
2. SQL Editor → New query
3. Copy entire [ADMISSIONS_SCHEMA.sql](./ADMISSIONS_SCHEMA.sql)
4. Paste into editor
5. Click Run

**Verify**:
```sql
SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;
```
Expected: 6 tables (programmes, applicants, academic_backgrounds, completed_programmes, applications, application_documents)

---

### Phase 2: Storage Bucket (2-3 min)
**Status**: Manual creation required  
**What to create**: Private bucket named "documents"

**Steps**:
1. Go to Supabase console
2. Storage → New bucket
3. Name: `documents`, Privacy: **Private**
4. Create

**Verify**: Bucket appears in Storage list with "Private" status

---

### Phase 3: Storage RLS Policies (5 min)
**File**: [STORAGE_POLICIES.sql](./STORAGE_POLICIES.sql)  
**Status**: Ready to execute  
**Contents**: 4 policies for document security

**Steps**:
1. Go to Supabase console
2. SQL Editor → New query
3. Copy entire [STORAGE_POLICIES.sql](./STORAGE_POLICIES.sql)
4. Paste into editor
5. Click Run

**Verify**: documents bucket shows 4 policies configured

---

### Phase 4: Verification (2-3 min)
**File**: [scripts/verify-database.ts](./scripts/verify-database.ts)  
**Status**: Ready to run  
**What it checks**: Connection, tables, programmes, storage, write permissions

**Steps**:
```bash
npx ts-node scripts/verify-database.ts
```

**Expected Output**:
```
✅ Connected to Supabase
✅ Table "programmes" exists
✅ Table "applicants" exists
✅ Table "academic_backgrounds" exists
✅ Table "completed_programmes" exists
✅ Table "applications" exists
✅ Table "application_documents" exists
✅ All 5 programmes loaded
✅ Storage bucket "documents" exists
```

---

## What's Included

### Database Schema ✅
- 6 production-ready tables
- Complete relationships and constraints
- 8 performance indexes
- Validation rules (email, phone, graduation year)
- Row-Level Security policies
- 5 programmes reference data

### Storage Configuration ✅
- Bucket setup instructions
- 4 RLS policies
- Path-based access control
- Document immutability enforcement

### Documentation ✅
- Quick start guide (9.5 KB)
- Detailed setup guide (12.4 KB)
- Executive summary (14 KB)
- SQL schema with comments (5.2 KB)
- Storage policy documentation (4.8 KB)

### Verification Tool ✅
- TypeScript verification script
- Checks all 6 components
- Color-coded output
- Ready to run: `npx ts-node scripts/verify-database.ts`

---

## Database Tables

### 1. `programmes` (Reference Data)
Store official programmes: basic, diploma, bsc, masters, doctorate
- Fields: id, title, route, description, duration, images
- Immutable reference table

### 2. `applicants`
Store applicant personal information
- Fields: name, DOB, gender, email (unique), phone, WhatsApp, address, state, country
- Validation: Email format, phone length (7-20 digits)

### 3. `academic_backgrounds`
Store applicant educational history (1:1 with applicants)
- Fields: qualification, institution, field, graduation year
- Validation: Graduation year (1900 to current)

### 4. `completed_programmes`
Track programmes applicant has completed (M2M with programmes)
- Links: applicant_id, programme_id
- Used for eligibility checks

### 5. `applications`
Main admissions record
- Fields: applicant_id, programme_id, reference_number (unique), status, notes
- Status: submitted, under_review, approved, rejected, enrolled
- Constraint: One application per programme per applicant
- Reference format: GCI-YYYY-XXXXXXX

### 6. `application_documents`
Metadata for uploaded documents
- Fields: application_id, document_type, file_name, file_size, mime_type, storage_path, uploaded_at
- Types: certificate (PDF/JPG/PNG), photograph (JPG/PNG)
- Constraint: Max one certificate + one photograph per application

---

## Storage Bucket

**Name**: documents  
**Privacy**: Private  
**Path Structure**:
```
documents/
  applications/{application_id}/
    certificate/{filename}.{ext}
    photograph/{filename}.{ext}
```

**Policies**:
1. Allow document uploads to /applications path
2. Allow read-back of own uploaded documents
3. Prevent document deletion
4. Prevent document updates (immutable)

---

## Deployment Timeline

| Phase | Duration | Files | Status |
|-------|----------|-------|--------|
| 1. Schema | 5-10 min | ADMISSIONS_SCHEMA.sql | Ready |
| 2. Storage | 2-3 min | Manual (Supabase UI) | Ready |
| 3. Policies | 5 min | STORAGE_POLICIES.sql | Ready |
| 4. Verify | 2-3 min | scripts/verify-database.ts | Ready |
| **Total** | **14-21 min** | All complete | ✅ GO |

---

## Quick Reference

### File Sizes
- ADMISSIONS_SCHEMA.sql: 5.2 KB
- STORAGE_POLICIES.sql: 4.8 KB
- ADMISSIONS_SETUP_GUIDE.md: 12.4 KB
- QUICK_START.md: 9.5 KB
- SETUP_COMPLETION_SUMMARY.md: 14 KB
- scripts/verify-database.ts: 5.6 KB

### Total Documentation: ~51 KB

### Environment Variables Required
```
NEXT_PUBLIC_SUPABASE_URL=https://avafupuzloystdalctbg.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
```

### Supabase Project
- **ID**: avafupuzloystdalctbg
- **Console**: https://app.supabase.com
- **Region**: (as configured in project)

---

## Next Steps After Deployment

### ✅ After Phases 1-4 Complete
1. Run verification tool
2. Test with sample submission
3. Verify end-to-end flow

### ⏭️ Phase 5: API Integration (Developer Task)
1. Update `/api/admissions/applications`
2. Insert applicant data to database
3. Insert academic background
4. Insert application (auto-generates reference)
5. Upload documents to storage
6. Insert document metadata

### ⏭️ Phase 6: Admin Features (Future)
1. Build admin dashboard
2. Implement review workflow
3. Add email notifications
4. Create applicant portal

---

## Troubleshooting

### Table already exists
→ Use cleanup script in [ADMISSIONS_SCHEMA.sql](./ADMISSIONS_SCHEMA.sql) comments, then re-run

### Storage bucket not found
→ Re-create manually: Supabase → Storage → New bucket → documents (Private)

### Verification script fails
→ Check .env.local has NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY

### RLS policies not working
→ Ensure all tables have RLS enabled (check Policies tab in Supabase)

---

## Key Requirements Met

✅ **No secret exposure**: No API keys in documentation  
✅ **No assumptions**: All requirements extracted from code  
✅ **Production ready**: Constraints, validation, indexes included  
✅ **Secure by default**: RLS policies configured  
✅ **Scalable**: Proper indexing and structure  
✅ **Documented**: Comprehensive guides and examples  
✅ **Verifiable**: Automated verification tool included  

---

## Support Resources

| Question | Answer Location |
|----------|-----------------|
| How do I deploy? | [QUICK_START.md](./QUICK_START.md) |
| What does each table do? | [SETUP_COMPLETION_SUMMARY.md](./SETUP_COMPLETION_SUMMARY.md) |
| I got an error | [ADMISSIONS_SETUP_GUIDE.md](./ADMISSIONS_SETUP_GUIDE.md) - Troubleshooting section |
| How do I verify? | Run `npx ts-node scripts/verify-database.ts` |
| What's the schema? | [ADMISSIONS_SCHEMA.sql](./ADMISSIONS_SCHEMA.sql) - see comments |
| Storage configuration? | [STORAGE_POLICIES.sql](./STORAGE_POLICIES.sql) |
| Complete overview? | [SETUP_COMPLETION_SUMMARY.md](./SETUP_COMPLETION_SUMMARY.md) |

---

## Status Checklist

### Design Phase ✅
- [x] Requirements extracted from application code
- [x] Schema designed with relationships
- [x] Constraints and validation specified
- [x] Security policies planned
- [x] Storage structure designed

### Documentation Phase ✅
- [x] SQL migration script created
- [x] Storage policies documented
- [x] Setup guide written
- [x] Quick start checklist created
- [x] Verification tool built
- [x] Executive summary prepared

### Ready for Deployment ✅
- [x] All files created
- [x] Documentation complete
- [x] Verification tool ready
- [x] No sensitive data exposed
- [x] Estimated timeline: 14-21 minutes

---

**Project Status**: 🟢 READY TO DEPLOY

All components are complete and ready for production deployment. Start with [QUICK_START.md](./QUICK_START.md) for immediate deployment, or read [SETUP_COMPLETION_SUMMARY.md](./SETUP_COMPLETION_SUMMARY.md) for full context.

**Estimated Deployment Time**: 14-21 minutes  
**Dependencies**: Supabase project access only  
**Risk Level**: Low (non-destructive, can be redone)
