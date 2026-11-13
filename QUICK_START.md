# 🚀 Green Centre Admissions - QUICK START CHECKLIST

**Status**: Database schema ready for deployment  
**Last Updated**: 2026-11-13  
**Next Action**: Execute SQL migration in Supabase

---

## What Has Been Completed ✅

### Design & Documentation
- [x] **Schema Design**: 6 tables with relationships, constraints, indexes
- [x] **Data Model**: Mapped to actual application requirements
- [x] **Security**: RLS policies designed for future enhancements
- [x] **Storage**: Bucket configuration and policies specified
- [x] **SQL Migration**: Complete migration script ready to execute
- [x] **Setup Guide**: Step-by-step instructions for Supabase deployment
- [x] **Verification Tool**: Script to check database state

### Files Ready for Use

```
📄 ADMISSIONS_SCHEMA.sql          (5.2 KB) ← Execute in Supabase SQL Editor
📄 STORAGE_POLICIES.sql            (4.8 KB) ← Execute AFTER bucket created
📄 ADMISSIONS_SETUP_GUIDE.md      (12.4 KB) ← Full deployment instructions
📄 scripts/verify-database.ts      (5.6 KB) ← Run verification: npx ts-node scripts/verify-database.ts
```

---

## What Needs to Be Done (In Order)

### Phase 1: Database Schema (Estimated: 5-10 minutes)

**Steps:**
1. Go to: https://app.supabase.com
2. Select project: **avafupuzloystdalctbg**
3. Navigate to: **SQL Editor** (left sidebar)
4. Click: **New query**
5. Open: [ADMISSIONS_SCHEMA.sql](/workspaces/green-centre-institute-website2/ADMISSIONS_SCHEMA.sql)
6. Copy entire content
7. Paste into SQL Editor
8. Click: **Run**
9. Verify all tables created ✅

**Expected output:**
```
6 tables created
- programmes (with 5 reference records)
- applicants
- academic_backgrounds  
- completed_programmes
- applications
- application_documents
```

**Verification** (in SQL Editor):
```sql
SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;
```

---

### Phase 2: Storage Bucket (Estimated: 2-3 minutes)

**Steps:**
1. In Supabase, go to: **Storage** (left sidebar)
2. Click: **New bucket**
3. Set:
   - Name: `documents`
   - Privacy: **Private** ⚠️ (Not public)
   - Click: **Create bucket**

**Verification** (in Supabase):
- Look for "documents" in Storage bucket list
- Verify Privacy shows "Private"

---

### Phase 3: Storage RLS Policies (Estimated: 5 minutes)

**Option A: Using SQL Editor (Recommended)**

1. In SQL Editor, click: **New query**
2. Open: [STORAGE_POLICIES.sql](/workspaces/green-centre-institute-website2/STORAGE_POLICIES.sql)
3. Copy entire content
4. Paste into new SQL query
5. Click: **Run**

**Option B: Manual via GUI**

Go to Storage → documents → Policies → Add 4 policies:
- (Policy 1) Allow document uploads to applications
- (Policy 2) Allow read of own uploaded documents  
- (Policy 3) Prevent anonymous document deletion
- (Policy 4) Prevent document updates

See [ADMISSIONS_SETUP_GUIDE.md](/workspaces/green-centre-institute-website2/ADMISSIONS_SETUP_GUIDE.md) Phase 3 for details.

**Verification** (in Supabase):
- Go to Storage → documents → Policies
- Should show 4 policies configured

---

### Phase 4: Verification (Estimated: 2-3 minutes)

**Run verification script:**
```bash
# From project root:
npx ts-node scripts/verify-database.ts
```

Expected output:
```
✅ Connected to Supabase
✅ Table "programmes" exists
✅ Table "applicants" exists
✅ Table "academic_backgrounds" exists
✅ Table "completed_programmes" exists
✅ Table "applications" exists
✅ Table "application_documents" exists
✅ All 5 programmes loaded
ℹ️ RLS check requires admin access
✅ Storage bucket "documents" exists
```

---

## Checklist for Each Phase

### Phase 1: Schema ✓ Complete when:
- [ ] All 6 tables exist in Supabase
- [ ] programmes table has 5 rows (basic, diploma, bsc, masters, doctorate)
- [ ] Indexes created (at least 8 indexes total)
- [ ] RLS policies show as enabled on each table

### Phase 2: Storage ✓ Complete when:
- [ ] "documents" bucket appears in Storage list
- [ ] Privacy shows as "Private"
- [ ] Bucket is selectable in Policies tab

### Phase 3: RLS Policies ✓ Complete when:
- [ ] documents bucket shows 4 policies
- [ ] All 4 policy names appear in policies list
- [ ] Each policy has green status toggle

### Phase 4: Verification ✓ Complete when:
- [ ] Verification script runs without errors
- [ ] All 6 tables reported as existing
- [ ] Programmes data returned successfully
- [ ] Storage bucket detected

---

## What Happens Next?

### After Database Setup
The application at `/api/admissions/applications` can now:
1. Receive form submissions from `/admissions/registration`
2. Validate applicant data
3. Create applicant records in `applicants` table
4. Store academic background
5. Generate unique application reference numbers
6. Upload documents to `documents` bucket
7. Store document metadata in `application_documents`

### Current Application Flow
```
Form Submission
    ↓
API Validation
    ↓
Database: Insert applicant
    ↓
Database: Insert academic background
    ↓
Database: Insert application (auto-generates reference)
    ↓
Storage: Upload certificate
    ↓
Storage: Upload photograph
    ↓
Database: Record document metadata
    ↓
Return reference number to applicant
```

### Future Enhancements (Not Yet Implemented)
- [ ] Applicant authentication & dashboard
- [ ] Admin review interface
- [ ] Application approval/rejection workflow
- [ ] Email notifications
- [ ] Document download API
- [ ] Audit trail for changes

---

## Troubleshooting

### "Table already exists" error
**Solution**: Drop and recreate
```sql
DROP TABLE IF EXISTS application_documents CASCADE;
DROP TABLE IF EXISTS completed_programmes CASCADE;
DROP TABLE IF EXISTS applications CASCADE;
DROP TABLE IF EXISTS academic_backgrounds CASCADE;
DROP TABLE IF EXISTS applicants CASCADE;
DROP TABLE IF EXISTS programmes CASCADE;
```
Then run ADMISSIONS_SCHEMA.sql again.

### Storage bucket not found
**Solution**: Re-create the bucket
1. Go to Storage → documents
2. Click three-dot menu → Delete
3. Create new bucket named "documents" (Private)

### Verification script fails
**Causes & Solutions**:
- ❌ "Environment variables not configured"
  → Make sure `.env.local` has NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY

- ❌ "Cannot find table"
  → Table hasn't been created yet; run ADMISSIONS_SCHEMA.sql

- ❌ "Cannot access storage"
  → Storage bucket not created; create "documents" bucket in Supabase

---

## Files Reference

| File | Purpose | Size | Action |
|------|---------|------|--------|
| [ADMISSIONS_SCHEMA.sql](/workspaces/green-centre-institute-website2/ADMISSIONS_SCHEMA.sql) | Database migration | 5.2 KB | Execute in SQL Editor |
| [STORAGE_POLICIES.sql](/workspaces/green-centre-institute-website2/STORAGE_POLICIES.sql) | Storage RLS configuration | 4.8 KB | Execute in SQL Editor (after bucket created) |
| [ADMISSIONS_SETUP_GUIDE.md](/workspaces/green-centre-institute-website2/ADMISSIONS_SETUP_GUIDE.md) | Detailed setup instructions | 12.4 KB | Read for complete context |
| [scripts/verify-database.ts](/workspaces/green-centre-institute-website2/scripts/verify-database.ts) | Verification & testing | 5.6 KB | Run: `npx ts-node scripts/verify-database.ts` |

---

## Quick Reference

### Supabase Project Details
- **Project ID**: avafupuzloystdalctbg
- **URL**: (from NEXT_PUBLIC_SUPABASE_URL in .env.local)
- **Console**: https://app.supabase.com

### Database Structure
```
programmes (reference) → applications ← applicants
                            ↓
                   application_documents
                   
applicants → academic_backgrounds
applicants ← completed_programmes → programmes
```

### Storage Structure
```
documents/
  applications/
    {application_id}/
      certificate/
        {file_id}.pdf
      photograph/
        {file_id}.jpg
```

### Application Reference Format
```
GCI-YYYY-XXXXXXXXXXXXXXX

GCI           = Green Centre Institute
YYYY          = Year (2026, 2027, etc.)
XXXXXXXXXXXXXXX = 15 random alphanumeric characters
```

Example: `GCI-2026-ABC123DEF456GHI`

---

## Estimated Timeline

| Phase | Duration | Status |
|-------|----------|--------|
| Schema Execution | 5-10 min | ⏭️ Next |
| Storage Creation | 2-3 min | ⏭️ After schema |
| RLS Policies | 5 min | ⏭️ After storage |
| Verification | 2-3 min | ⏭️ Final check |
| **Total** | **14-21 min** | Ready to start |

---

## Ready to Start?

### Step 1: Execute Database Schema
1. Copy [ADMISSIONS_SCHEMA.sql](/workspaces/green-centre-institute-website2/ADMISSIONS_SCHEMA.sql)
2. Paste into Supabase SQL Editor
3. Click Run
4. Proceed to Step 2

### Step 2: Create Storage Bucket
1. Go to Supabase Storage
2. Create "documents" bucket (Private)
3. Proceed to Step 3

### Step 3: Configure RLS Policies
1. Copy [STORAGE_POLICIES.sql](/workspaces/green-centre-institute-website2/STORAGE_POLICIES.sql)
2. Paste into Supabase SQL Editor
3. Click Run
4. Proceed to Step 4

### Step 4: Verify Setup
```bash
npx ts-node scripts/verify-database.ts
```

✅ **When all checks pass, the admissions database is ready for production use.**

---

## Support

- 📖 Full setup guide: [ADMISSIONS_SETUP_GUIDE.md](/workspaces/green-centre-institute-website2/ADMISSIONS_SETUP_GUIDE.md)
- 📋 Schema details: [ADMISSIONS_SCHEMA.sql](/workspaces/green-centre-institute-website2/ADMISSIONS_SCHEMA.sql) (see comments)
- 🔍 Verification tool: [scripts/verify-database.ts](/workspaces/green-centre-institute-website2/scripts/verify-database.ts)

**Questions?** Review the detailed guide or check troubleshooting section above.
