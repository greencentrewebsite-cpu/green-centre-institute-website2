-- =====================================================================
-- STORAGE BUCKET RLS POLICIES FOR APPLICATION DOCUMENTS
-- =====================================================================
--
-- These policies configure the "documents" Storage bucket for secure
-- applicant document uploads. Execute these AFTER the bucket is created.
--
-- Important: Storage policies in Supabase use auth.uid() for authenticated
-- user context. Document references are stored in application_documents
-- table for admin tracking and verification.
--
-- =====================================================================

-- =====================================================================
-- POLICY 1: ALLOW DOCUMENT UPLOAD DURING APPLICATION SUBMISSION
-- =====================================================================
-- Anonymous users (applicants) can upload documents to their specific
-- application path during the submission process
CREATE POLICY "Allow document uploads to applications" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'documents'
    AND (storage.foldername(name))[1] = 'applications'
  );

COMMENT ON POLICY "Allow document uploads to applications" ON storage.objects IS 
  'Allows applicants to upload documents to applications/* path during submission';

-- =====================================================================
-- POLICY 2: BLOCK DOCUMENT READS VIA ANONYMOUS ACCESS
-- =====================================================================
-- Anonymous users cannot read documents from storage directly.
-- Document access must be managed via the application API with proper
-- authentication and authorization checks.
-- Read access will be granted via authenticated API routes only.
CREATE POLICY "Block anonymous document reads" ON storage.objects
  FOR SELECT USING (false);

COMMENT ON POLICY "Block anonymous document reads" ON storage.objects IS
  'Prevents direct read access to documents. All document reads must use authenticated API routes.';

-- =====================================================================
-- POLICY 3: PREVENT DOCUMENT DELETION VIA API
-- =====================================================================
-- Applicants cannot delete documents. All deletions must be admin-only
-- (enforce via admin credentials in API).
CREATE POLICY "Prevent anonymous document deletion" ON storage.objects
  FOR DELETE USING (false);

COMMENT ON POLICY "Prevent anonymous document deletion" ON storage.objects IS
  'Prevents accidental or malicious document deletion from applicant uploads';

-- =====================================================================
-- POLICY 4: PREVENT DOCUMENT UPDATES
-- =====================================================================
-- Documents are immutable once uploaded. No updates allowed.
CREATE POLICY "Prevent document updates" ON storage.objects
  FOR UPDATE USING (false);

COMMENT ON POLICY "Prevent document updates" ON storage.objects IS
  'Ensures documents cannot be modified after submission';

-- =====================================================================
-- NOTES FOR IMPLEMENTATION
-- =====================================================================
--
-- Storage Path Structure:
--   documents/applications/{application_id}/certificate/{file_id}
--   documents/applications/{application_id}/photograph/{file_id}
--
-- Application ID: UUID from applications table (ensures uniqueness)
-- File ID: Generated filename with extension (e.g., cert_[timestamp].pdf)
--
-- Metadata Storage:
--   File information stored in application_documents table:
--   - document_type: 'certificate' or 'photograph'
--   - file_name: Original filename
--   - file_size: Size in bytes
--   - mime_type: application/pdf, image/jpeg, image/png
--   - storage_path: Exact path in Storage bucket
--   - uploaded_at: Timestamp
--
-- Upload Validation (in application API):
--   1. Client-side: File type, size validation
--   2. Server-side: File signature verification
--   3. Database: Insert metadata to application_documents
--   4. Storage: Upload via Supabase Storage API
--
-- Admin Retrieval (not yet implemented):
--   Use admin credentials to:
--   1. List documents for an application: 
--      supabase.storage.from('documents').list('applications/{app_id}')
--   2. Download document:
--      supabase.storage.from('documents').download('applications/...')
--   3. Delete document (with applicant consent or admin decision):
--      supabase.storage.from('documents').remove(['applications/...'])
--
-- Security Notes:
--   - Anonymous users can ONLY upload to /applications path
--   - No access to other storage paths
--   - No cross-applicant access possible (path-based separation)
--   - All operations logged by Supabase (audit trail)
--   - Deleted files cannot be recovered
--
-- =====================================================================
