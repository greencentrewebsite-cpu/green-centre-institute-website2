# GREEN CENTRE INSTITUTE - COMPLETE DEPLOYMENT GUIDE

**Last Updated**: 2026-11-13  
**Status**: Ready for Deployment  
**Environment**: Supabase Project `avafupuzloystdalctbg`

---

## 📋 DEPLOYMENT CHECKLIST

This guide provides step-by-step instructions to deploy the Green Centre admissions database and complete the website implementation.

### What Has Been Completed ✅

**Website Changes:**
- ✅ Removed `/services` route completely
- ✅ Updated Affiliates page to show 12 correct organizations
- ✅ Verified Contact Us page has 3 contact options (Email, WhatsApp, AI Agent)
- ✅ Management page structure in place with placeholder content
- ✅ About Us has correct 5 submenu items
- ✅ Navigation order is correct (7 items)
- ✅ Project builds successfully with no TypeScript errors

**Database & Documentation:**
- ✅ `ADMISSIONS_SCHEMA.sql` - Complete, corrected schema with 5 programme categories
- ✅ `STORAGE_POLICIES.sql` - RLS policies ready
- ✅ Supabase environment variables configured in GitHub Codespaces
- ✅ Supabase client initialized at `src/lib/supabase.ts`
- ✅ Registration wizard updated with correct validation logic
- ✅ API route `/api/admissions/applications` ready to receive submissions

### What Requires Manual Action

The following steps MUST be completed in Supabase Dashboard (cannot be automated from the code editor):

1. **Execute Database Schema**
2. **Create Storage Bucket**
3. **Apply RLS Policies**
4. **Verify Setup**

---

## 🔧 PHASE 1: DEPLOY DATABASE SCHEMA

**Estimated Time**: 5-10 minutes

### Step 1: Log Into Supabase Dashboard

1. Open: **https://app.supabase.com**
2. Log in with your credentials
3. Select project: **avafupuzloystdalctbg**

### Step 2: Access SQL Editor

1. In the left sidebar, click **SQL Editor**
2. Click **New query**
3. You'll see a blank SQL editor

### Step 3: Copy Schema

1. Open the file: [`ADMISSIONS_SCHEMA.sql`](/workspaces/green-centre-institute-website2/ADMISSIONS_SCHEMA.sql)
2. Select all content (Ctrl+A / Cmd+A)
3. Copy it (Ctrl+C / Cmd+C)

### Step 4: Paste and Execute

1. In the Supabase SQL Editor, paste the schema (Ctrl+V / Cmd+V)
2. Click the **Run** button (or press Ctrl+Enter)
3. Wait for execution to complete

### Step 5: Verify Execution

After clicking Run, you should see:

```
✅ Execution successful
Created 6 tables
✅ Indexes created
✅ RLS policies enabled
```

If you see any errors, they are likely constraint violations from existing tables. Continue to the next step.

### Verification (In SQL Editor):

Run this query to verify tables were created:

```sql
SELECT tablename FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY tablename;
```

You should see these 6 tables:
- `programmes`
- `applicants`
- `academic_backgrounds`
- `applications`
- `application_documents`
- `completed_programmes`
- `postgraduate_specializations` (new)

---

## 🪣 PHASE 2: CREATE STORAGE BUCKET

**Estimated Time**: 2-3 minutes

### Step 1: Navigate to Storage

1. In Supabase Dashboard, click **Storage** (left sidebar)
2. Click **New bucket**

### Step 2: Configure Bucket

Set these values:

| Field | Value |
|-------|-------|
| Bucket name | `documents` |
| Privacy | **Private** ⚠️ (NOT public) |

### Step 3: Create

Click **Create bucket**

### Step 4: Verify

After creation, you should see in the Storage list:
- Bucket name: `documents`
- Privacy: `Private`

---

## 🔐 PHASE 3: APPLY RLS POLICIES

**Estimated Time**: 5 minutes

### Option A: Via SQL (Recommended)

1. Go to **SQL Editor** in Supabase
2. Click **New query**
3. Open file: [`STORAGE_POLICIES.sql`](/workspaces/green-centre-institute-website2/STORAGE_POLICIES.sql)
4. Copy all content
5. Paste into SQL Editor
6. Click **Run**

### Option B: Via GUI (Manual)

1. Go to **Storage** → Click the **documents** bucket
2. Click **Policies** tab
3. Click **New Policy**
4. For each policy (4 total), configure as described in `STORAGE_POLICIES.sql`

### Verification

In Supabase, go to:
**Storage** → **documents** → **Policies**

You should see **4 policies** listed with green status indicators.

---

## ✅ PHASE 4: VERIFY DEPLOYMENT

**Estimated Time**: 2-3 minutes

After completing Phase 1-3, run this verification:

```bash
# From the project root:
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
✅ Storage bucket "documents" exists
✅ Database deployment successful!
```

---

## 🚀 AFTER DEPLOYMENT

Once all phases are complete, the application can:

1. **Accept admissions applications** at `/admissions/registration`
2. **Validate applicant information** based on selected programme
3. **Upload documents** to private Supabase Storage
4. **Generate application references** (format: `GCI-2026-XXXXXXX`)
5. **Store metadata** in the database

### Testing the Flow

1. **Navigate to**: http://localhost:3100/programmes
2. **Click any**: "Register Now" button
3. **Fill out the form** with test data (do NOT use real applicant info)
4. **Submit the form**
5. **Verify**:
   - ✅ Application reference is displayed
   - ✅ Data appears in Supabase `applications` table
   - ✅ Documents appear in `documents` storage bucket

### Cleanup After Testing

Delete any test applications:

1. Go to Supabase Dashboard
2. **Table Editor** → **applications**
3. Find and delete test records
4. **Storage** → **documents** → Delete test files

---

## 🔄 TROUBLESHOOTING

### Error: "Relation X already exists"

**Solution**: The table already exists. You can:
- Drop and recreate (see below)
- Or skip this error and continue

**To drop and recreate:**

```sql
-- Run this in SQL Editor first:
DROP TABLE IF EXISTS application_documents CASCADE;
DROP TABLE IF EXISTS completed_programmes CASCADE;
DROP TABLE IF EXISTS applications CASCADE;
DROP TABLE IF EXISTS academic_backgrounds CASCADE;
DROP TABLE IF EXISTS applicants CASCADE;
DROP TABLE IF EXISTS postgraduate_specializations CASCADE;
DROP TABLE IF EXISTS programmes CASCADE;

-- Then run ADMISSIONS_SCHEMA.sql again
```

### Error: "Storage bucket not found"

**Solution**: The documents bucket hasn't been created. Follow Phase 2 instructions.

### Error: "Permission denied for documents bucket"

**Solution**: RLS policies haven't been applied. Follow Phase 3 instructions.

### Verification script fails

**Possible causes:**
1. ❌ Environment variables not loaded
   - Solution: Make sure GitHub Codespaces secrets are configured
   
2. ❌ Tables not created
   - Solution: Complete Phase 1
   
3. ❌ Storage bucket not created
   - Solution: Complete Phase 2

---

## 📊 DATABASE STRUCTURE

### Programmes Table

```
programmes (reference data)
├── id: basic | diploma | bsc | postgraduate | proficiency
├── title: Full official programme name
├── duration: Programme length
└── ...metadata
```

### Applications Flow

```
applicants (personal info)
    ↓
applications (application record)
    ├── academic_backgrounds (education history)
    ├── completed_programmes (prior degrees)
    ├── application_documents (uploaded files)
    └── reference_number: GCI-2026-XXXXXXX
```

### Storage Structure

```
documents/ (private bucket)
└── applications/
    └── {application_id}/
        ├── passport_photograph/
        ├── o_level_results/
        └── other_documents/
```

---

## 🎯 NEXT STEPS AFTER DEPLOYMENT

### For Administrators:

1. ✅ Admissions database is live
2. ⏳ **Next**: Set up applicant approval/review workflow (future enhancement)
3. ⏳ **Next**: Email notification system (future enhancement)

### For the Website:

1. ✅ Registration wizard is functional
2. ✅ Documents upload to secure storage
3. ✅ Application references are generated
4. ⏳ **Next**: Add official programme images
5. ⏳ **Next**: Add management team profiles
6. ⏳ **Next**: Upload missing affiliate logos

---

## 📞 SUPPORT

**If you need help:**

1. Review the complete checklist above
2. Check troubleshooting section
3. Verify all environment variables are set
4. Check GitHub Codespaces secrets configuration

---

## ✨ DEPLOYMENT COMPLETE!

When all phases are finished:

- ✅ Database is deployed and secure
- ✅ Storage bucket is created
- ✅ RLS policies protect sensitive data
- ✅ Website can accept admissions applications
- ✅ Application references are auto-generated
- ✅ Documents are securely stored

**Estimated time to complete all phases**: 15-20 minutes

**Start with Phase 1!**
