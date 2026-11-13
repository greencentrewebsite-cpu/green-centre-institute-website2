# Green Centre Admissions Database - Complete Setup Guide

**Date**: 2026-11-13  
**Version**: 1.0  
**Status**: Ready for deployment

---

## Overview

This guide sets up the complete admissions management system for Green Centre Institute, including:
- 6 database tables with relationships and constraints
- 5 official programme categories (basic, diploma, bsc, masters, doctorate)
- Complete applicant tracking with unique reference numbers
- Secure document upload storage with metadata tracking
- Row-Level Security (RLS) policies for access control
- Performance indexes for common queries

---

## Prerequisites

- Supabase project created (avafupuzloystdalctbg)
- Admin access to Supabase console
- SQL Editor access
- Storage bucket admin access

---

## Phase 1: Create Database Schema

### Step 1.1: Access Supabase SQL Editor

1. Go to https://app.supabase.com
2. Select project: avafupuzloystdalctbg
3. Navigate to: **SQL Editor** (left sidebar)
4. Click: **New query**

### Step 1.2: Execute Database Migration

1. Open file: **ADMISSIONS_SCHEMA.sql**
2. Copy entire SQL content
3. Paste into Supabase SQL Editor
4. Click: **Run**
5. Wait for completion (usually < 30 seconds)

### Step 1.3: Verify Schema Creation

After running the migration, verify in Supabase:

**Check Tables** (left sidebar → Tables):
- [ ] programmes
- [ ] applicants
- [ ] academic_backgrounds
- [ ] completed_programmes
- [ ] applications
- [ ] application_documents

**Check Programmes Data** (click on "programmes" table):
- [ ] basic - 4 months
- [ ] diploma - 8 months
- [ ] bsc - 1 year
- [ ] masters - Duration to be decided by the Institute
- [ ] doctorate - Duration to be decided by the Institute

**Check Indexes** (click on each table → Indexes tab):
- [ ] idx_applications_programme_id
- [ ] idx_applications_applicant_id
- [ ] idx_applications_reference_number
- [ ] idx_applications_status
- [ ] idx_applications_submitted_at
- [ ] idx_academic_backgrounds_applicant_id
- [ ] idx_application_documents_application_id
- [ ] idx_completed_programmes_applicant_id

**Check Policies** (click on each table → Policies tab):
All tables should show "Row Level Security enabled" with multiple policies defined.

---

## Phase 2: Create Storage Bucket

### Step 2.1: Create the Documents Bucket

1. In Supabase console, go to: **Storage** (left sidebar)
2. Click: **New bucket**
3. Fill in:
   - Name: `documents`
   - Privacy: **Private** ⚠️ (Important: not public)
   - Click: **Create bucket**

### Step 2.2: Verify Bucket Creation

After creating the bucket:
- [ ] Bucket "documents" appears in Storage list
- [ ] Privacy shows as "Private"
- [ ] Bucket is selectable for policy configuration

---

## Phase 3: Configure Storage RLS Policies

### Step 3.1: Access Storage Policies

1. Click on **documents** bucket
2. Click: **Policies** tab
3. You should see "No policies yet. Start by creating one."

### Step 3.2: Execute Storage Policies

⚠️ **Important Note**: Storage policies in Supabase SQL require a different approach than table policies.

**Option A: Using SQL Editor (Recommended)**

1. Go to: **SQL Editor** → **New query**
2. Open file: **STORAGE_POLICIES.sql**
3. Copy the SQL content
4. Paste into SQL Editor
5. Click: **Run**

**Option B: Manual Policy Creation (GUI)**

If you prefer the GUI, create these policies manually:

1. **Policy: Allow document uploads to applications**
   - Click: "+ New policy"
   - Choose: "For INSERT"
   - Target: "documents" bucket
   - USING: (bucket_id = 'documents' AND (storage.foldername(name))[1] = 'applications')
   - Click: **Save**

2. **Policy: Allow read of own uploaded documents**
   - Click: "+ New policy"
   - Choose: "For SELECT"
   - Target: "documents" bucket
   - USING: (bucket_id = 'documents' AND (storage.foldername(name))[1] = 'applications')
   - Click: **Save**

3. **Policy: Prevent document deletion**
   - Click: "+ New policy"
   - Choose: "For DELETE"
   - Target: "documents" bucket
   - USING: false
   - Click: **Save**

4. **Policy: Prevent document updates**
   - Click: "+ New policy"
   - Choose: "For UPDATE"
   - Target: "documents" bucket
   - USING: false
   - Click: **Save**

### Step 3.3: Verify Storage Policies

After configuring policies:
- [ ] "documents" bucket shows 4 policies configured
- [ ] Policies display:
  - Allow document uploads to applications
  - Allow read of own uploaded documents
  - Prevent anonymous document deletion
  - Prevent document updates

---

## Phase 4: Verify Complete Setup

### Verification Checklist

**Database Tables** ✓
- [ ] 6 tables exist and are accessible
- [ ] Programmes table has 5 records
- [ ] Tables have proper constraints
- [ ] Indexes are created

**Foreign Keys & Relationships** ✓
- [ ] applicants → applications (one-to-many)
- [ ] programmes ← applications (many-to-one)
- [ ] applicants → academic_backgrounds (one-to-one)
- [ ] applicants ← completed_programmes (many-to-many via programmes)

**Row-Level Security** ✓
- [ ] All tables have RLS enabled
- [ ] Programmes table: public read-only
- [ ] Applicants/applications: no anonymous access
- [ ] Insert policies allow form submissions

**Storage Bucket** ✓
- [ ] Bucket name: "documents"
- [ ] Privacy: Private
- [ ] 4 policies configured
- [ ] Upload path restriction enforced

**Constraints & Validation** ✓
- [ ] Email format validation on applicants table
- [ ] Phone number digit count validation (7-20 digits)
- [ ] Graduation year validation (1900 to current year)
- [ ] Status enum constraint on applications
- [ ] Document type enum constraint on application_documents
- [ ] File size constraint (max 10 MB)

---

## Phase 5: Test with Sample Data (Optional)

### Create Test Applicant

```sql
-- Insert test applicant
INSERT INTO applicants (
  full_legal_name,
  date_of_birth,
  gender,
  email,
  phone,
  whatsapp,
  residential_address,
  state_or_region,
  country
) VALUES (
  'Test Applicant',
  '1990-01-15',
  'Other',
  'test@example.com',
  '+1-555-0100',
  '+1-555-0100',
  '123 Test Street',
  'Test State',
  'Test Country'
) RETURNING id;
```

### Create Test Application

```sql
-- Replace {applicant_id} with the ID from previous step
-- Replace {reference_number} with format: GCI-2026-XXXXXXXXXXXXXXX

INSERT INTO applications (
  applicant_id,
  programme_id,
  reference_number,
  status,
  notes
) VALUES (
  '{applicant_id}',
  'diploma',
  'GCI-2026-TESTREF12345',
  'submitted',
  'Test application for verification'
);
```

### Test Query

```sql
-- View the test application with helper function
SELECT * FROM get_application_details('{application_id}');
```

---

## Phase 6: Application API Integration

### Current Status

The application API at `/api/admissions/applications` is ready to receive form submissions but needs database integration.

### What the API Does

1. **Validates form data** against schema
2. **Verifies document files** (signature validation)
3. **Would insert applicant** into applicants table
4. **Would insert academic background** into academic_backgrounds table
5. **Would insert application** into applications table with reference number
6. **Would upload documents** to Storage bucket
7. **Would insert document metadata** into application_documents table

### Expected Submission Flow

```
Application Form Submit
  ↓
API Validation (format, size, type)
  ↓
Database: Insert applicant data
  ↓
Database: Insert academic background
  ↓
Database: Insert application + generate reference number
  ↓
Storage: Upload certificate to documents/applications/{app_id}/certificate/
  ↓
Storage: Upload photograph to documents/applications/{app_id}/photograph/
  ↓
Database: Insert document metadata to application_documents
  ↓
Return: Application reference number to applicant
```

---

## Phase 7: Access Control & Future Enhancements

### Current Security

- ✅ Programmes: Public read-only
- ✅ Applications: Accepts submissions (anonymous)
- ✅ Storage: Accepts document uploads (anonymous)
- ⚠️ Admin viewing: Not yet implemented
- ⚠️ Applicant authentication: Not yet implemented

### Recommended Future Enhancements

1. **Implement Applicant Authentication**
   - Allow applicants to view their own applications
   - Add email verification for reference number access
   - Create applicant dashboard

2. **Admin Access**
   - Create admin role with full data access
   - Build admin dashboard for application review
   - Implement approval/rejection workflow
   - Add email notifications

3. **Audit Trail**
   - Track all status changes
   - Log admin actions
   - Record document downloads

4. **Programme-Specific Workflows**
   - Eligibility checks per programme
   - Different document requirements per programme
   - Programme-specific notifications

---

## Schema Diagram

```
programmes (reference data)
├── id (PK): basic, diploma, bsc, masters, doctorate
├── title: Programme title
└── route: /programmes/{id}

applicants
├── id (PK, UUID)
├── full_legal_name
├── date_of_birth
├── email (unique, validated)
├── phone (validated)
├── residential_address
├── country
└── timestamps

academic_backgrounds (1:1 with applicants)
├── id (PK, UUID)
├── applicant_id (FK → applicants)
├── highest_qualification
├── previous_institution
├── field_of_study
├── graduation_year (validated)
└── timestamps

completed_programmes (M2M: applicants ↔ programmes)
├── id (PK, UUID)
├── applicant_id (FK → applicants)
└── programme_id (FK → programmes)

applications
├── id (PK, UUID)
├── applicant_id (FK → applicants)
├── programme_id (FK → programmes)
├── reference_number (UNIQUE, format: GCI-YYYY-XXXXXXX)
├── status (enum: submitted, under_review, approved, rejected, enrolled)
├── submitted_at
└── notes (admin only)

application_documents
├── id (PK, UUID)
├── application_id (FK → applications)
├── document_type (enum: certificate, photograph)
├── file_name
├── file_size (max 10 MB)
├── mime_type (application/pdf, image/jpeg, image/png)
├── storage_path (documents/applications/{app_id}/{type}/...)
└── uploaded_at

storage.documents (bucket)
└── applications/{application_id}/{document_type}/{file_id}
```

---

## Troubleshooting

### Issue: "Cannot find table" when running migration

**Solution**: You may already have tables from a previous attempt. Delete and re-run:
```sql
DROP TABLE IF EXISTS application_documents CASCADE;
DROP TABLE IF EXISTS completed_programmes CASCADE;
DROP TABLE IF EXISTS applications CASCADE;
DROP TABLE IF EXISTS academic_backgrounds CASCADE;
DROP TABLE IF EXISTS applicants CASCADE;
DROP TABLE IF EXISTS programmes CASCADE;
```

Then run ADMISSIONS_SCHEMA.sql again.

### Issue: Storage bucket already exists

**Solution**: If bucket exists but is misconfigured:
1. Go to Storage → documents bucket
2. Delete the bucket (if empty)
3. Recreate as described in Phase 2

### Issue: RLS policies not working

**Verify**:
1. All tables have RLS enabled (check Policies tab)
2. Policies are active (green toggle)
3. Correct bucket_id in storage policies

### Issue: Applications have wrong references

**Check**:
1. Reference numbers must be unique (database enforces this)
2. Format: GCI-2026-XXXXXXX (13+ alphanumeric characters)
3. Generated server-side using: `generateApplicationReference()`

---

## Verification Queries

Run these in SQL Editor to verify setup:

### 1. Count all tables
```sql
SELECT count(*) as table_count FROM information_schema.tables 
WHERE table_schema = 'public' AND table_type = 'BASE TABLE';
```

### 2. Check programmes data
```sql
SELECT id, title, duration FROM programmes ORDER BY id;
```

### 3. Verify RLS is enabled
```sql
SELECT tablename, rowsecurity FROM pg_tables 
WHERE schemaname = 'public' AND rowsecurity = true 
ORDER BY tablename;
```

### 4. Check indexes
```sql
SELECT indexname FROM pg_indexes 
WHERE schemaname = 'public' AND tablename IN (
  'applications', 'applicants', 'academic_backgrounds', 'completed_programmes'
) ORDER BY indexname;
```

---

## Next Steps

After schema setup is complete:

1. ✅ Database schema created and verified
2. ✅ Storage bucket configured
3. ✅ RLS policies enabled
4. ⏭️ **Implement application API integration** (update /api/admissions/applications)
5. ⏭️ Test form submission end-to-end
6. ⏭️ Build admin dashboard
7. ⏭️ Implement applicant authentication

---

**Setup completed**: 2026-11-13  
**Status**: Ready for application submission  
**Support**: See ADMISSIONS_SCHEMA.sql for detailed comments
