# Phase 7: Application Submission API Implementation

**Objective:** Connect the registration form to the database and implement actual application submission.

**Prerequisites:**
- ✅ Phase 6 complete (database schema prepared)
- ⏳ Owner has deployed database via DEPLOYMENT_INSTRUCTIONS.md (Phases 1-4)
- ✅ Supabase project configured with environment variables

**Expected Outcome:**
- Application submissions saved to database
- Documents uploaded to private storage
- Unique application reference generated (GCI-YYYY-XXXXXXX)
- All data persisted and verified

---

## Implementation Checklist

### 1. Implement Application Submission API Route

**File:** `src/app/api/admissions/applications/route.ts`

**Current Status:** Returns 503 (not configured)

**Must Implement:**

```typescript
export async function POST(request: Request) {
  try {
    // 1. Parse request body
    const formData = await request.formData();
    
    // 2. Extract application data (personal info, academic background, documents)
    const applicantData = {
      fullName: formData.get('fullName'),
      dateOfBirth: formData.get('dateOfBirth'),
      // ... all personal fields
    };
    
    const academicData = {
      previousQualification: formData.get('previousQualification'),
      // ... programme-specific fields
    };
    
    // 3. Validate all required fields for selected programme
    const validation = validateApplicationData(applicantData, academicData, programme);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.errors }, { status: 400 });
    }
    
    // 4. Use server-side Supabase client (with service-role key)
    const supabaseAdmin = createServiceRoleClient();
    
    // 5. Create applicant record
    const { data: applicant, error: applicantError } = await supabaseAdmin
      .from('applicants')
      .insert([applicantData])
      .select()
      .single();
    
    if (applicantError) throw applicantError;
    
    // 6. Create academic background record
    const { data: academic, error: academicError } = await supabaseAdmin
      .from('academic_backgrounds')
      .insert([{ applicant_id: applicant.id, ...academicData }])
      .select()
      .single();
    
    if (academicError) throw academicError;
    
    // 7. Create application record (generates reference)
    const reference = generateApplicationReference(); // GCI-YYYY-XXXXXXX
    const { data: application, error: appError } = await supabaseAdmin
      .from('applications')
      .insert([{
        applicant_id: applicant.id,
        programme_id: programmeId,
        study_route: studyRoute,
        application_reference: reference,
        status: 'submitted',
        submitted_at: new Date().toISOString()
      }])
      .select()
      .single();
    
    if (appError) throw appError;
    
    // 8. Upload documents to private storage
    const documentFiles = formData.getAll('documents');
    const uploadPromises = documentFiles.map(async (file, index) => {
      const fileName = `${application.id}/${file.name}`;
      const { data, error } = await supabaseAdmin.storage
        .from('documents')
        .upload(fileName, file);
      
      if (error) throw error;
      
      // Save metadata to application_documents
      await supabaseAdmin
        .from('application_documents')
        .insert([{
          application_id: application.id,
          document_type: getDocumentType(file.name),
          file_name: file.name,
          file_size: file.size,
          file_path: data.path,
          uploaded_at: new Date().toISOString()
        }]);
    });
    
    await Promise.all(uploadPromises);
    
    // 9. Return success with application reference
    return NextResponse.json({
      success: true,
      applicationReference: reference,
      message: 'Application submitted successfully'
    }, { status: 200 });
    
  } catch (error) {
    console.error('Application submission error:', error);
    return NextResponse.json(
      { error: 'Failed to submit application' },
      { status: 500 }
    );
  }
}
```

### 2. Create Server-Side Supabase Client

**File:** `src/lib/supabase-admin.ts` (new file)

**Purpose:** Initialize Supabase client with service-role key for server operations

```typescript
import { createClient } from '@supabase/supabase-js';

export function createServiceRoleClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!url || !serviceRoleKey) {
    throw new Error('Missing Supabase configuration');
  }
  
  return createClient(url, serviceRoleKey);
}
```

**Important:**
- `SUPABASE_SERVICE_ROLE_KEY` is a server-only environment variable (not NEXT_PUBLIC_)
- Owner must add this secret to GitHub Codespaces
- Never expose this key to browser code

### 3. Generate Application Reference

**File:** `src/lib/application-reference.ts` (new file)

**Purpose:** Generate unique GCI-YYYY-XXXXXXX references

```typescript
export function generateApplicationReference(): string {
  const year = new Date().getFullYear();
  const randomNumber = Math.floor(Math.random() * 10000000)
    .toString()
    .padStart(7, '0');
  return `GCI-${year}-${randomNumber}`;
}

export function validateApplicationReference(ref: string): boolean {
  return /^GCI-\d{4}-\d{7}$/.test(ref);
}
```

### 4. Update Registration Form

**File:** `src/components/registration-wizard.tsx`

**Changes Required:**

```typescript
// Update submit handler
async function handleSubmit(data: ApplicationFormData) {
  setLoading(true);
  setError(null);
  
  try {
    const formData = new FormData();
    
    // Append all form fields
    formData.append('fullName', data.personalInfo.fullName);
    // ... append all other fields
    
    // Append files
    data.documents.forEach((doc, index) => {
      if (doc.file) {
        formData.append('documents', doc.file);
        formData.append(`documentType_${index}`, doc.type);
      }
    });
    
    // Call API
    const response = await fetch('/api/admissions/applications', {
      method: 'POST',
      body: formData
    });
    
    if (!response.ok) {
      throw new Error('Application submission failed');
    }
    
    const result = await response.json();
    
    // Show confirmation with application reference
    showConfirmation({
      reference: result.applicationReference,
      email: data.personalInfo.email
    });
    
  } catch (error) {
    setError(error.message);
  } finally {
    setLoading(false);
  }
}
```

### 5. Create Confirmation Component

**File:** `src/components/application-confirmation.tsx` (new file)

**Purpose:** Display application reference and confirmation message

```typescript
export function ApplicationConfirmation({ reference, email }: Props) {
  return (
    <div className="success-container">
      <h2>Application Submitted Successfully</h2>
      <p>Your application reference number:</p>
      <code className="reference-number">{reference}</code>
      <p>A confirmation email has been sent to {email}</p>
      <p>Administration Contact:</p>
      <p>Email: greencentrewebsite@gmail.com</p>
      <p>Phone/WhatsApp: 09168276872</p>
    </div>
  );
}
```

### 6. Update Environment Configuration

**Owner Action Required:**

Add to GitHub Codespaces secrets:
- `SUPABASE_SERVICE_ROLE_KEY` (from Supabase project settings)

This is a **server-only secret** and must NOT be exposed to the browser.

---

## Implementation Stages

### Stage 1: API Infrastructure (Day 1)
- [ ] Create `src/lib/supabase-admin.ts`
- [ ] Create `src/lib/application-reference.ts`
- [ ] Test reference generation
- [ ] Test service-role client initialization

### Stage 2: API Implementation (Day 2)
- [ ] Implement POST handler in `src/app/api/admissions/applications/route.ts`
- [ ] Implement applicant creation
- [ ] Implement application creation
- [ ] Add error handling and validation

### Stage 3: Document Upload (Day 3)
- [ ] Implement document upload to private storage
- [ ] Implement application_documents metadata saving
- [ ] Handle file validation (type, size)
- [ ] Handle upload failures

### Stage 4: Frontend Integration (Day 4)
- [ ] Update registration form to POST to API
- [ ] Implement loading state during submission
- [ ] Create confirmation component
- [ ] Display application reference
- [ ] Test end-to-end flow

### Stage 5: Testing (Day 5)
- [ ] Test submission for each programme category
- [ ] Test all 5 programme routes
- [ ] Verify database records created
- [ ] Verify documents uploaded
- [ ] Verify references generated correctly

---

## Testing Checklist

### Unit Tests

- [ ] Reference generation creates correct format
- [ ] Reference validation accepts valid formats
- [ ] Application data validation catches missing fields
- [ ] File upload validation rejects wrong types/sizes

### Integration Tests

- [ ] Can create applicant record
- [ ] Can create academic background record
- [ ] Can create application record
- [ ] Can upload document to storage
- [ ] Can save document metadata

### End-to-End Tests

- [ ] Submit basic programme application
- [ ] Submit diploma application (regular route)
- [ ] Submit diploma application (alternative route with certificate)
- [ ] Submit BSc application (standard route)
- [ ] Submit BSc application (direct entry with diploma)
- [ ] Submit postgraduate application
- [ ] Submit proficiency application
- [ ] Verify all records appear in database
- [ ] Verify documents appear in storage
- [ ] Verify application reference displayed

### Error Cases

- [ ] Missing required fields → validation error
- [ ] Wrong file type → upload rejected
- [ ] File too large → upload rejected
- [ ] Database connection failure → clear error message
- [ ] Storage upload failure → clear error message
- [ ] Duplicate submission attempt → handled gracefully

---

## Database Verification Queries (Post-Submission)

After submitting a test application, verify:

```sql
-- Check applicant was created
SELECT * FROM applicants WHERE email = 'test@example.com';

-- Check academic background was created
SELECT * FROM academic_backgrounds WHERE applicant_id = ?;

-- Check application was created with reference
SELECT * FROM applications WHERE application_reference LIKE 'GCI-%';

-- Check documents were saved
SELECT * FROM application_documents WHERE application_id = ?;

-- Check document storage
-- (Use Supabase Dashboard: Storage > documents folder)
```

---

## Common Issues & Solutions

### Issue: "Missing Supabase configuration"
**Cause:** SUPABASE_SERVICE_ROLE_KEY not set  
**Solution:** Owner must add to GitHub Codespaces secrets

### Issue: "Permission denied" when creating applicants
**Cause:** Using anon key instead of service-role key  
**Solution:** Ensure createServiceRoleClient() uses SUPABASE_SERVICE_ROLE_KEY

### Issue: Documents not uploading
**Cause:** Storage policies blocking anonymous uploads  
**Solution:** Verify STORAGE_POLICIES.sql was deployed (should allow INSERT)

### Issue: Duplicate applications created
**Cause:** No duplicate prevention at API level  
**Solution:** Implement request deduplication using unique transaction IDs

### Issue: Application reference not displaying
**Cause:** Response not parsed correctly in frontend  
**Solution:** Verify API returns JSON with applicationReference field

---

## Security Considerations

### Do NOT
- ❌ Expose service-role key to browser
- ❌ Allow anonymous users to modify other applicants' data
- ❌ Store applicant emails or documents in public storage
- ❌ Skip validation of applicant data
- ❌ Create additional storage policies manually

### Do
- ✅ Validate all input on server side
- ✅ Use service-role key only on server
- ✅ Log errors for debugging (without exposing PII)
- ✅ Implement rate limiting (future phase)
- ✅ Use HTTPS only
- ✅ Keep private key in environment variables

---

## Success Criteria

Phase 7 is complete when:

1. ✅ Application submission API returns 200 (not 503)
2. ✅ Test application saved to database
3. ✅ Test documents uploaded to private storage
4. ✅ Application reference generated (GCI-YYYY-XXXXXXX)
5. ✅ Confirmation displayed to user with reference
6. ✅ All 5 programme routes tested and working
7. ✅ Build passes with no errors
8. ✅ No TypeScript errors
9. ✅ No console errors during submission

---

## Next Phase (Phase 8 - Optional)

After Phase 7 is complete and tested:

- Admin interface for viewing applications
- Application status management
- Document review and verification workflow
- Email notifications to applicants
- Bulk export of applications
- Payment processing (future)

---

## References

- [ADMISSIONS_SCHEMA.sql](./ADMISSIONS_SCHEMA.sql) - Database schema
- [DEPLOYMENT_INSTRUCTIONS.md](./DEPLOYMENT_INSTRUCTIONS.md) - Database deployment
- [PHASE_6_COMPLETION_SUMMARY.md](./PHASE_6_COMPLETION_SUMMARY.md) - Phase 6 status
- [src/lib/programmes.ts](./src/lib/programmes.ts) - Programme definitions
- [src/lib/registration-validation.ts](./src/lib/registration-validation.ts) - Validation rules
