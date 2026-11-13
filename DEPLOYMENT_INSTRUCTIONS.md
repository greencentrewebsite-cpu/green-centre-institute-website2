# Green Centre Institute - Database Deployment Guide

## Overview

This guide provides step-by-step instructions for deploying the Green Centre admissions database schema to Supabase. The database supports the five official programme categories and the complete application submission system.

**IMPORTANT:** These instructions require the owner to perform actions directly in the Supabase Dashboard. Do NOT share private credentials. Do NOT commit credentials to source control.

---

## Deployment Scope

**This deployment covers:**
- ✅ Database schema (7 tables, 5 programmes)
- ✅ Row-Level Security (RLS) policies
- ✅ Storage bucket and storage policies
- ✅ Basic security hardening
- ❌ NOT application submission API (implemented in Phase 7 after deployment)
- ❌ NOT admin interface (future phase)
- ❌ NOT document upload/download implementation (Phase 7)

**Expected after deployment:**
- Database and tables exist and are queryable
- Storage bucket exists and policies are active
- RLS policies block unauthorized direct access
- Next step: Implement application API routes in Phase 7

---

## Prerequisites

✅ Supabase project is already created
✅ GitHub Codespaces secrets are configured:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
✅ The corrected SQL files are in the repository:
  - `ADMISSIONS_SCHEMA.sql`
  - `STORAGE_POLICIES.sql`

---

## PHASE 1: Deploy Database Schema

### Step 1: Open Supabase SQL Editor

1. Open your Supabase project: https://app.supabase.com
2. Log in with your owner account
3. Select your Green Centre project
4. Navigate to **SQL Editor** (left sidebar)
5. Click **New Query**

### Step 2: Copy and Execute Schema SQL

1. Open the file `ADMISSIONS_SCHEMA.sql` in your code editor
2. Copy the entire contents
3. Paste into the Supabase SQL Editor
4. Click **Run** (or press `Ctrl+Enter` / `Cmd+Enter`)

**Expected Output:**
- No errors
- Tables created: `programmes`, `applicants`, `academic_backgrounds`, `completed_programmes`, `postgraduate_specializations`, `applications`, `application_documents`
- Indexes created for performance

**If you see errors:**
- The schema has been corrected; check that the entire file was copied
- Do NOT run the query multiple times to avoid constraint violations
- If a table already exists, the schema uses `CREATE TABLE IF NOT EXISTS` and will skip it

### Step 3: Verify Schema Deployment

In the SQL Editor, run this verification query:

```sql
-- Verify all tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name IN ('programmes', 'applicants', 'academic_backgrounds', 'completed_programmes', 
                     'postgraduate_specializations', 'applications', 'application_documents')
ORDER BY table_name;
```

**Expected Result:** 7 rows showing all table names

Then verify the five official programmes are loaded:

```sql
SELECT id, title, route FROM programmes ORDER BY id;
```

**Expected Result:** 5 rows with IDs: `basic`, `diploma`, `bsc`, `postgraduate`, `proficiency`

---

## PHASE 2: Create Private Storage Bucket

### Step 1: Access Storage

1. In Supabase, click **Storage** (left sidebar)
2. Click **Create a new bucket**

### Step 2: Create "documents" Bucket

1. **Bucket name:** `documents`
2. **Public bucket:** Toggle OFF (keep it private)
3. Click **Create bucket**

### Step 3: Verify Bucket

- You should see `documents` listed in the Storage buckets

---

## PHASE 3: Deploy Storage Security Policies

### Step 1: Open SQL Editor (New Query)

1. Go back to **SQL Editor**
2. Click **New Query**

### Step 2: Copy and Execute Storage Policies

1. Open the file `STORAGE_POLICIES.sql` in your code editor
2. Copy the entire contents
3. Paste into the SQL Editor
4. Click **Run**

**Expected Output:**
- No errors
- 4 policies created for the `documents` bucket

**Note:** If you see "Policy already exists" errors, you can safely ignore them if running this again.

### Step 3: Verify Storage Policies

In the SQL Editor, run:

```sql
-- Verify storage policies - filtered for expected policies
SELECT policyname, cmd, roles, qual, with_check
FROM pg_policies
WHERE schemaname = 'storage'
  AND tablename = 'objects'
  AND policyname IN (
    'Allow document uploads to applications',
    'Block anonymous document reads',
    'Prevent anonymous document deletion',
    'Prevent document updates'
  )
ORDER BY policyname;
```

**Expected Result:** Exactly 4 rows showing:
1. "Allow document uploads to applications" (INSERT)
2. "Block anonymous document reads" (SELECT USING false)
3. "Prevent anonymous document deletion" (DELETE USING false)
4. "Prevent document updates" (UPDATE USING false)

**Important Security Notes:**
- Documents are uploaded by anonymous users to isolated paths
- All document reads are blocked at storage level via `USING (false)` policy
- Document access must be managed via authenticated API routes only (Phase 7)
- This prevents cross-applicant document access at the storage layer
- Admin operations (viewing documents) require authenticated API routes with additional verification

**Storage Policy Security Model:**
The `USING (false)` policy blocks reads by denying access through that policy path. If additional permissive policies are accidentally created, they would allow reads. To ensure security:
- Do NOT manually create additional SELECT policies on the `documents` bucket
- Only use the 4 policies defined in STORAGE_POLICIES.sql
- All document access must go through application API routes (implemented in Phase 7)
- API routes will implement additional ownership verification

### Handling Duplicate Policies

**IMPORTANT:** If you run `STORAGE_POLICIES.sql` twice, you will get errors about existing policies. This is expected behavior:
- You can safely drop old policies and rerun the file
- OR you can manually verify the four policies exist and skip rerunning
- Do NOT ignore the errors - they indicate the policies already exist
- See Troubleshooting section if you need to reset policies

---

## PHASE 4: Enable Row-Level Security (RLS)

### Step 1: Verify Table-Level RLS Policies

The schema defines RLS policies on sensitive tables. Verify they are in place:

```sql
-- Verify RLS policies on tables
SELECT schemaname, tablename, policyname, cmd
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('applicants', 'applications', 'application_documents', 'academic_backgrounds', 'completed_programmes')
ORDER BY tablename, policyname;
```

**Expected Result:** Multiple rows showing policies for each table. Key policies:
- **applications:** `applications_allow_anonymous_insert` (INSERT), `applications_no_anonymous_select` (SELECT USING false)
- **application_documents:** `application_documents_allow_insert` (INSERT), `application_documents_block_select` (SELECT USING false)
- **applicants:** Block SELECT and INSERT for anonymous access
- **academic_backgrounds:** Block SELECT and INSERT for anonymous access

These policies ensure:
- Anonymous users can ONLY insert new applications/documents
- Anonymous users CANNOT read any data
- No SELECT access is granted to anonymous users
- Authenticated admin users (via API) can read data through trusted API routes

**Important Note About Applicants Table:**
The `applicants` table blocks both SELECT and INSERT for anonymous users. This means:
- Applicants cannot be directly inserted by anonymous code
- In Phase 7, the application API route will need to handle applicant creation
- The API route will be implemented with server-side logic (using service role)
- For now, this table is simply prepared for future implementation

**Important:** The policies use `USING (false)` to block reads, which means:
- Database returns 0 rows for SELECT queries
- Application must use API routes with proper authentication
- Admin operations must verify user is authorized

### Step 2: Check RLS Status

In SQL Editor, verify RLS is enabled:

```sql
-- Check RLS on each sensitive table
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public'
  AND tablename IN ('applicants', 'applications', 'application_documents', 'academic_backgrounds', 'completed_programmes')
ORDER BY tablename;
```

**Expected Result:** All tables should show `t` (true) for `rowsecurity`

If RLS is not enabled on any table, you can enable it:

```sql
ALTER TABLE applicants ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE application_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE academic_backgrounds ENABLE ROW LEVEL SECURITY;
ALTER TABLE completed_programmes ENABLE ROW LEVEL SECURITY;
```

```sql
ALTER TABLE applicants ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE application_documents ENABLE ROW LEVEL SECURITY;
```

### Step 2: Review Default Policies

The schema deployment should have created default RLS policies that restrict anonymous access. If needed, the policies can be configured in the **Authentication → Policies** section of Supabase Dashboard.

---

## PHASE 5: Verification

### Run the Verification Script

Once the database is deployed, verify everything from your local environment:

```bash
cd /workspaces/green-centre-institute-website2
npx ts-node scripts/verify-database.ts
```

This script will check:
1. ✅ Supabase connection
2. ✅ All 7 tables exist
3. ✅ All 5 programmes are loaded
4. ✅ RLS policies are active
5. ✅ Storage bucket exists
6. ✅ Write permissions work correctly

**Expected Output:**
```
✅ Connected to Supabase
✅ All 7 tables exist
✅ All 5 official programmes loaded
✅ RLS policies configured
✅ Documents storage bucket exists
✅ Write permissions working
```

---

## Important Security Notes

### What NOT to Do

❌ Do NOT expose the Supabase service-role key in browser code
❌ Do NOT commit credentials to git
❌ Do NOT use service-role credentials in `NEXT_PUBLIC_` environment variables
❌ Do NOT make the `documents` bucket public

### What IS Safe

✅ `NEXT_PUBLIC_SUPABASE_URL` - This is safe to share; it's just the project URL
✅ `NEXT_PUBLIC_SUPABASE_ANON_KEY` - This is limited to anonymous operations only
✅ RLS policies restrict what anonymous users can access
✅ Document uploads go to `documents/` with proper path restrictions

---

## Database Schema Overview

### Tables

1. **programmes** - Reference data for 5 official programme categories
2. **applicants** - Personal information (name, contact, address)
3. **academic_backgrounds** - Educational history per applicant
4. **completed_programmes** - Many-to-many: applicants who completed programmes
5. **postgraduate_specializations** - Specific postgraduate pathways (Masters, PhD, etc.)
6. **applications** - Application submissions with status and reference numbers
7. **application_documents** - Metadata for uploaded documents

### Application Reference Format

Applications receive a unique reference number in format: `GCI-YYYY-XXXXXXX`

Example: `GCI-2025-A1B2C3D4E5F6G7`

---

## Troubleshooting

### "Cannot find module" or connection errors

If the application can't connect to Supabase:
- Verify `NEXT_PUBLIC_SUPABASE_URL` is set correctly in GitHub Codespaces secrets
- Verify `NEXT_PUBLIC_SUPABASE_ANON_KEY` is set correctly
- Run `npm run build` to check for errors
- Restart the development server: `npm run dev`

### "RLS policy preventing operation"

This is expected! It means:
- Anonymous users can't view other applicants' data ✓
- RLS is working correctly ✓
- The application should use the stored API routes to submit applications

### "Relation does not exist"

This means the table wasn't created. Go back to PHASE 1 and verify all SQL ran successfully.

### "Unique violation" on application submission

If you see this error, it means an applicant may be trying to submit multiple applications for the same programme. This is intentionally blocked by unique indexes. The application UI should prevent this, but if it happens, the database enforces it.

---

## Next Steps

After deployment:

1. ✅ Test the registration form: Navigate to `/programmes/basic` → click "Register Now"
2. ✅ Submit a test application
3. ✅ Verify the database saves the application
4. ✅ Check that documents are uploaded to the private storage bucket
5. ✅ Verify no errors in the application logs

---

## Support

If you encounter issues:
- Check Supabase Dashboard → Logs for error details
- Verify all tables were created: `SELECT * FROM programmes LIMIT 1;`
- Test the verification script: `npx ts-node scripts/verify-database.ts`
- Review this guide's Troubleshooting section

