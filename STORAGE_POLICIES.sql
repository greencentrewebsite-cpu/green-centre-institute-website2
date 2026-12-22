-- Historical policy reference. Use the versioned admissions migration and
-- ADMISSIONS_SETUP_GUIDE.md instead of applying this file separately.
-- Applicant documents are uploaded by the server using a Supabase secret key.
-- Keep the "documents" bucket private and deny direct browser access.
-- The service key bypasses these policies and must remain server-side.

DROP POLICY IF EXISTS "Allow document uploads to applications" ON storage.objects;
DROP POLICY IF EXISTS "Block anonymous document reads" ON storage.objects;
DROP POLICY IF EXISTS "Prevent anonymous document deletion" ON storage.objects;
DROP POLICY IF EXISTS "Prevent document updates" ON storage.objects;
DROP POLICY IF EXISTS "documents_server_access_only" ON storage.objects;

CREATE POLICY "documents_server_access_only" ON storage.objects
  FOR ALL
  USING (bucket_id = 'documents' AND false)
  WITH CHECK (bucket_id = 'documents' AND false);
