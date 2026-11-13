-- =====================================================================
-- GREEN CENTRE INSTITUTE ADMISSIONS DATABASE SCHEMA
-- =====================================================================
-- 
-- This migration creates the complete admissions management system for
-- Green Centre Institute. It includes:
-- - Five official programme categories
-- - Postgraduate specializations as a separate table
-- - Applicant personal and academic information
-- - Application tracking with status and reference numbers
-- - Document metadata for uploaded files with programme-specific requirements
-- - Complete Row-Level Security (RLS) policies
-- - Performance indexes
--
-- IMPORTANT: Five Official Programmes
-- 1. Basic Professional Certificate Program in Natural Medicine and TCM
-- 2. Diploma in Natural and Complementary Medicine
-- 3. Degree Program (B.Sc in Public Health and Complementary Medicine)
-- 4. Post Graduate Programs (contains specializations)
-- 5. Other Certificates Programs (Proficiency)
--
-- Document requirements are programme-specific:
-- - Basic: Passport photograph only
-- - Diploma: Passport photo + O-Level results OR Basic certificate (alternative route)
-- - BSc: Passport photo + O-Level results OR Diploma certificate (direct-entry)
-- - Postgraduate: Passport photo + credentials (programme-specific, defined per specialization)
-- - Proficiency: Passport photograph only
--
-- Created: 2026-11-13
-- Last Updated: 2026-11-13 (Corrected to actual programme categories)
-- =====================================================================

-- =====================================================================
-- 1. PROGRAMMES TABLE (Reference data - 5 official categories)
-- =====================================================================
CREATE TABLE IF NOT EXISTS programmes (
  id TEXT PRIMARY KEY CHECK (id IN ('basic', 'diploma', 'bsc', 'postgraduate', 'proficiency')),
  title VARCHAR(250) NOT NULL UNIQUE,
  route VARCHAR(50) NOT NULL UNIQUE,
  overview TEXT NOT NULL,
  duration VARCHAR(50) NOT NULL,
  description TEXT NOT NULL,
  image_url VARCHAR(500),
  image_alt TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

COMMENT ON TABLE programmes IS 'Five official Green Centre Institute programme categories. Immutable reference data.';
COMMENT ON COLUMN programmes.id IS 'Programme identifier: basic, diploma, bsc, postgraduate, proficiency';
COMMENT ON COLUMN programmes.title IS 'Full official programme title';
COMMENT ON COLUMN programmes.route IS 'Application URL route for this programme category';

-- =====================================================================
-- 2. APPLICANTS TABLE (Personal information)
-- =====================================================================
CREATE TABLE IF NOT EXISTS applicants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_legal_name VARCHAR(150) NOT NULL,
  date_of_birth DATE NOT NULL,
  gender VARCHAR(100),
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  whatsapp VARCHAR(30),
  residential_address VARCHAR(250) NOT NULL,
  state_or_region VARCHAR(250) NOT NULL,
  country VARCHAR(250) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  CONSTRAINT email_valid CHECK (email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  CONSTRAINT phone_format CHECK (length(regexp_replace(phone, '\D', '', 'g')) BETWEEN 7 AND 20),
  CONSTRAINT whatsapp_format CHECK (whatsapp IS NULL OR length(regexp_replace(whatsapp, '\D', '', 'g')) BETWEEN 7 AND 20)
);

COMMENT ON TABLE applicants IS 'Personal information for applicants. Does not include application status or documents.';
COMMENT ON COLUMN applicants.email IS 'Valid email address for contact';
COMMENT ON COLUMN applicants.phone IS 'Primary contact phone number';
COMMENT ON COLUMN applicants.whatsapp IS 'Optional WhatsApp number';

-- =====================================================================
-- 3. ACADEMIC_BACKGROUNDS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS academic_backgrounds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  applicant_id UUID NOT NULL REFERENCES applicants(id) ON DELETE CASCADE,
  highest_qualification VARCHAR(250) NOT NULL,
  previous_institution VARCHAR(250) NOT NULL,
  field_of_study VARCHAR(250) NOT NULL,
  graduation_year INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  CONSTRAINT graduation_year_valid CHECK (graduation_year BETWEEN 1900 AND EXTRACT(YEAR FROM NOW())::INTEGER),
  CONSTRAINT only_one_per_applicant UNIQUE (applicant_id)
);

COMMENT ON TABLE academic_backgrounds IS 'Educational background for each applicant. One record per applicant.';
COMMENT ON COLUMN academic_backgrounds.graduation_year IS 'Year of graduation (1900 to current year)';

-- =====================================================================
-- 4. COMPLETED_PROGRAMMES TABLE (M2M: Applicants <-> Programmes)
-- =====================================================================
CREATE TABLE IF NOT EXISTS completed_programmes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  applicant_id UUID NOT NULL REFERENCES applicants(id) ON DELETE CASCADE,
  programme_id TEXT NOT NULL REFERENCES programmes(id) ON DELETE RESTRICT,
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  CONSTRAINT no_duplicate_completed UNIQUE (applicant_id, programme_id)
);

COMMENT ON TABLE completed_programmes IS 'Many-to-many: applicants who have completed Green Centre programmes.';
COMMENT ON COLUMN completed_programmes.programme_id IS 'Programme that the applicant has completed';

-- =====================================================================
-- 4B. POSTGRADUATE_SPECIALIZATIONS TABLE (Specializations under postgraduate programmes)
-- =====================================================================
-- Tracks specific postgraduate pathways (Masters, PhD, etc.) as specializations
-- Only used when programme_id = 'postgraduate'
CREATE TABLE IF NOT EXISTS postgraduate_specializations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(250) NOT NULL UNIQUE,
  description TEXT,
  duration VARCHAR(50),
  document_requirements TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

COMMENT ON TABLE postgraduate_specializations IS 'Specific postgraduate specializations and pathways (Masters, PhD, etc.). Referenced from applications when programme_id = "postgraduate".';
COMMENT ON COLUMN postgraduate_specializations.title IS 'Specialization title (e.g., "Master of Science in Natural Medicine")';
COMMENT ON COLUMN postgraduate_specializations.document_requirements IS 'Specific documents required for this specialization (e.g., "relevant bachelor degree, research proposal, academic references")';


-- =====================================================================
-- 5. APPLICATIONS TABLE (Main application records)
-- =====================================================================
CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  applicant_id UUID NOT NULL REFERENCES applicants(id) ON DELETE CASCADE,
  programme_id TEXT NOT NULL REFERENCES programmes(id) ON DELETE RESTRICT,
  postgraduate_specialization_id UUID REFERENCES postgraduate_specializations(id) ON DELETE SET NULL,
  application_route VARCHAR(50) DEFAULT 'standard',
  reference_number VARCHAR(100) NOT NULL UNIQUE,
  status VARCHAR(50) NOT NULL DEFAULT 'submitted',
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  notes TEXT,
  CONSTRAINT status_values CHECK (status IN (
    'submitted',
    'under_review', 
    'approved',
    'rejected',
    'enrolled'
  )),
  CONSTRAINT application_route_values CHECK (application_route IN ('standard', 'alternative', 'direct-entry')),
  CONSTRAINT postgrad_specialization_required CHECK (
    (programme_id = 'postgraduate' AND postgraduate_specialization_id IS NOT NULL) OR
    (programme_id != 'postgraduate' AND postgraduate_specialization_id IS NULL)
  )
);

-- Partial unique indexes to enforce one-application-per-programme for non-postgraduate and one per specialization for postgraduate
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_app_per_non_postgrad 
  ON applications (applicant_id, programme_id)
  WHERE programme_id != 'postgraduate';

CREATE UNIQUE INDEX IF NOT EXISTS idx_one_app_per_postgrad_specialization
  ON applications (applicant_id, postgraduate_specialization_id)
  WHERE programme_id = 'postgraduate' AND postgraduate_specialization_id IS NOT NULL;

COMMENT ON TABLE applications IS 'Application records. One application per applicant per programme (or per postgraduate specialization).';
COMMENT ON COLUMN applications.postgraduate_specialization_id IS 'For postgraduate applications only: specific specialization applied for (e.g., Masters, PhD)';
COMMENT ON COLUMN applications.application_route IS 'Route taken: standard (normal entry), alternative (e.g., Basic cert for Diploma), direct-entry (e.g., Diploma cert for BSc)';
COMMENT ON COLUMN applications.reference_number IS 'Unique reference for correspondence (format: GCI-YYYY-XXXXXXX)';
COMMENT ON COLUMN applications.status IS 'Application status: submitted, under_review, approved, rejected, enrolled';
COMMENT ON COLUMN applications.notes IS 'Internal review notes (visible to staff only)';

-- =====================================================================
-- 6. APPLICATION_DOCUMENTS TABLE (Document metadata)
-- =====================================================================
-- Stores metadata for uploaded documents. Actual files stored in Storage bucket.
-- No UNIQUE constraints - allows multiple documents of different types.
-- Document requirements are programme-specific and validated at application submission.
--
-- DOCUMENT TYPES BY PROGRAMME:
-- - basic: passport_photograph only
-- - diploma: passport_photograph, o_level_results OR basic_certificate (alternative route)
-- - bsc: passport_photograph, o_level_results OR diploma_certificate (direct-entry)
-- - postgraduate: passport_photograph, postgraduate_credential (specific requirements per specialization)
-- - proficiency: passport_photograph only
--
-- File formats per type:
-- - passport_photograph: JPG, PNG (max 10 MB)
-- - o_level_results: PDF, JPG, PNG (max 10 MB)
-- - basic_certificate: PDF, JPG, PNG (max 10 MB)
-- - diploma_certificate: PDF, JPG, PNG (max 10 MB)
-- - postgraduate_credential: PDF, JPG, PNG (max 10 MB)
CREATE TABLE IF NOT EXISTS application_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  document_type VARCHAR(50) NOT NULL,
  file_name VARCHAR(500) NOT NULL,
  file_size INTEGER NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  storage_path VARCHAR(500) NOT NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  CONSTRAINT document_type_valid CHECK (document_type IN (
    'passport_photograph',
    'o_level_results',
    'basic_certificate',
    'diploma_certificate',
    'postgraduate_credential'
  )),
  CONSTRAINT file_size_valid CHECK (file_size > 0 AND file_size <= 10485760),
  CONSTRAINT mime_type_valid CHECK (mime_type IN ('application/pdf', 'image/jpeg', 'image/png'))
);

COMMENT ON TABLE application_documents IS 'Metadata for uploaded documents. Actual files stored in Supabase Storage. Programme-specific document requirements enforced at API level.';
COMMENT ON COLUMN application_documents.document_type IS 'Type of document: passport_photograph, o_level_results, basic_certificate, diploma_certificate, postgraduate_credential';
COMMENT ON COLUMN application_documents.storage_path IS 'Path in Storage bucket: applications/{app_id}/{doc_type}/{file_id}';

-- =====================================================================
-- INDEXES (Performance optimization)
-- =====================================================================

-- Find applications by programme (for programme-specific workflows)
CREATE INDEX IF NOT EXISTS idx_applications_programme_id 
  ON applications(programme_id);

-- Find postgraduate applications by specialization
CREATE INDEX IF NOT EXISTS idx_applications_postgrad_specialization_id 
  ON applications(postgraduate_specialization_id);

-- Find applicant's applications (for applicant queries)
CREATE INDEX IF NOT EXISTS idx_applications_applicant_id 
  ON applications(applicant_id);

-- Find applications by reference number (for lookups from emails/correspondence)
CREATE INDEX IF NOT EXISTS idx_applications_reference_number 
  ON applications(reference_number);

-- Find applications by status (for filtering dashboard views)
CREATE INDEX IF NOT EXISTS idx_applications_status 
  ON applications(status);

-- Find applications by route (for filtering standard vs. alternative vs. direct-entry)
CREATE INDEX IF NOT EXISTS idx_applications_route
  ON applications(application_route);

-- Find recent applications (for activity tracking)
CREATE INDEX IF NOT EXISTS idx_applications_submitted_at 
  ON applications(submitted_at DESC);

-- Find applicant's academic background quickly
CREATE INDEX IF NOT EXISTS idx_academic_backgrounds_applicant_id 
  ON academic_backgrounds(applicant_id);

-- Find documents for an application (when downloading/viewing)
CREATE INDEX IF NOT EXISTS idx_application_documents_application_id 
  ON application_documents(application_id);

-- Find completed programmes for eligibility checks
CREATE INDEX IF NOT EXISTS idx_completed_programmes_applicant_id 
  ON completed_programmes(applicant_id);

-- =====================================================================
-- 2. INITIALIZE REFERENCE DATA (5 Official Programmes)
-- =====================================================================
-- Insert only if not already present
INSERT INTO programmes (id, title, route, overview, duration, description, image_url, image_alt)
VALUES
  (
    'basic',
    'Basic Professional Certificate Program in Natural Medicine and TCM',
    '/programmes/basic',
    'Programme-specific information for the Basic Professional Certificate Programme is being prepared for institute approval.',
    '4 months',
    'An introduction to the foundations of natural medicine and traditional Chinese medicine.',
    '/images/programmes/Basic Programme.jpg',
    'Students writing in a natural medicine classroom'
  ),
  (
    'diploma',
    'Diploma in Natural and Complementary Medicine',
    '/programmes/diploma',
    'Programme-specific information for the Diploma Programme is being prepared for institute approval.',
    '8 months',
    'Structured learning in natural medicine and professional development. Available via standard route (O-Level results) or alternative route (Basic certificate).',
    '/images/programmes/Graduates in Green and Blue Rows.jpg',
    'Graduates gathered in rows'
  ),
  (
    'bsc',
    'Degree Program (B.Sc in Public Health and Complementary Medicine)',
    '/programmes/bsc',
    'Programme-specific information for the B.Sc Degree Programme is being prepared for institute approval.',
    '1 year',
    'Degree-level study in public health and complementary medicine with academic inquiry. Available via standard route (O-Level results) or direct-entry route (Diploma certificate).',
    '/images/programmes/bsc programme.JPG',
    'A group in white coats outside the Nigeria Natural Medicine Development Agency'
  ),
  (
    'postgraduate',
    'Post Graduate Programs',
    '/programmes/postgraduate',
    'Programme-specific information for Post Graduate Programs is being prepared for institute approval.',
    'Duration to be decided by the Institute',
    'Advanced postgraduate qualifications including Masters, PhD, and specialized certifications. Specific document requirements depend on the chosen specialization.',
    '/images/programmes/Master Programme.jpg',
    'Graduates in academic dress at a ceremony'
  ),
  (
    'proficiency',
    'Other Certificates Programs (Proficiency)',
    '/programmes/proficiency',
    'Programme-specific information for Proficiency Certificate Programs is being prepared for institute approval.',
    'Varies by programme',
    'Professional certifications and proficiency-level qualifications in specialized areas of natural and complementary medicine.',
    '/images/programmes/doctotare programme.jpg',
    'A group in academic dress gathered outside a building'
  )
ON CONFLICT (id) DO NOTHING;

-- =====================================================================
-- 3. ROW-LEVEL SECURITY (RLS) POLICIES
-- =====================================================================

-- Enable RLS on all tables
ALTER TABLE programmes ENABLE ROW LEVEL SECURITY;
ALTER TABLE postgraduate_specializations ENABLE ROW LEVEL SECURITY;
ALTER TABLE applicants ENABLE ROW LEVEL SECURITY;
ALTER TABLE academic_backgrounds ENABLE ROW LEVEL SECURITY;
ALTER TABLE completed_programmes ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE application_documents ENABLE ROW LEVEL SECURITY;

-- =====================================================================
-- PROGRAMMES & POSTGRADUATE SPECIALIZATIONS: Public read-only
-- =====================================================================
CREATE POLICY "programmes_public_read" ON programmes
  FOR SELECT USING (true);

CREATE POLICY "programmes_no_write" ON programmes
  FOR INSERT WITH CHECK (false);

CREATE POLICY "programmes_no_update" ON programmes
  FOR UPDATE USING (false);

CREATE POLICY "programmes_no_delete" ON programmes
  FOR DELETE USING (false);

-- =====================================================================
-- POSTGRADUATE_SPECIALIZATIONS: Public read-only
-- =====================================================================
CREATE POLICY "postgrad_specializations_public_read" ON postgraduate_specializations
  FOR SELECT USING (true);

CREATE POLICY "postgrad_specializations_no_write" ON postgraduate_specializations
  FOR INSERT WITH CHECK (false);

CREATE POLICY "postgrad_specializations_no_update" ON postgraduate_specializations
  FOR UPDATE USING (false);

CREATE POLICY "postgrad_specializations_no_delete" ON postgraduate_specializations
  FOR DELETE USING (false);

-- =====================================================================
-- APPLICANTS: Only admins can view all; applicants can view their own
-- =====================================================================
-- Note: Future enhancement - currently visible to authenticated users only
-- For now, restrict to prevent data exposure to anonymous users
CREATE POLICY "applicants_no_anonymous_access" ON applicants
  FOR SELECT USING (false);

CREATE POLICY "applicants_no_anonymous_insert" ON applicants
  FOR INSERT WITH CHECK (false);

-- =====================================================================
-- ACADEMIC_BACKGROUNDS: Same as applicants (restricted access)
-- =====================================================================
CREATE POLICY "academic_backgrounds_no_anonymous_access" ON academic_backgrounds
  FOR SELECT USING (false);

CREATE POLICY "academic_backgrounds_no_anonymous_insert" ON academic_backgrounds
  FOR INSERT WITH CHECK (false);

-- =====================================================================
-- COMPLETED_PROGRAMMES: Same as applicants (restricted access)
-- =====================================================================
CREATE POLICY "completed_programmes_no_anonymous_access" ON completed_programmes
  FOR SELECT USING (false);

CREATE POLICY "completed_programmes_no_anonymous_insert" ON completed_programmes
  FOR INSERT WITH CHECK (false);

-- =====================================================================
-- APPLICATIONS: Restricted until authenticated users implemented
-- =====================================================================
-- Future: Allow applicants to insert their own applications
-- For now: Prevent anonymous access to protect applicant privacy
CREATE POLICY "applications_no_anonymous_access" ON applications
  FOR SELECT USING (false);

CREATE POLICY "applications_allow_insert" ON applications
  FOR INSERT WITH CHECK (true);

CREATE POLICY "applications_no_anonymous_select" ON applications
  FOR SELECT USING (auth.role() = 'authenticated');

-- =====================================================================
-- APPLICATION_DOCUMENTS: Restricted until authenticated users implemented
-- =====================================================================
CREATE POLICY "application_documents_no_anonymous_access" ON application_documents
  FOR SELECT USING (false);

CREATE POLICY "application_documents_allow_insert" ON application_documents
  FOR INSERT WITH CHECK (true);

-- =====================================================================
-- 4. VERIFICATION FUNCTIONS (Optional helpers)
-- =====================================================================

-- Function to get application with full details
CREATE OR REPLACE FUNCTION get_application_details(app_id UUID)
RETURNS TABLE (
  application_id UUID,
  reference_number VARCHAR,
  status VARCHAR,
  programme_title VARCHAR,
  applicant_name VARCHAR,
  applicant_email VARCHAR,
  submitted_at TIMESTAMP WITH TIME ZONE,
  passport_photo_uploaded BOOLEAN,
  required_documents_count INTEGER
) AS $$
SELECT
  a.id,
  a.reference_number,
  a.status,
  p.title,
  ap.full_legal_name,
  ap.email,
  a.submitted_at,
  EXISTS(SELECT 1 FROM application_documents WHERE application_id = a.id AND document_type = 'passport_photograph') as passport_photo_uploaded,
  COUNT(DISTINCT ad.id)::INTEGER as required_documents_count
FROM applications a
JOIN programmes p ON a.programme_id = p.id
JOIN applicants ap ON a.applicant_id = ap.id
LEFT JOIN application_documents ad ON a.id = ad.application_id
WHERE a.id = app_id
GROUP BY a.id, a.reference_number, a.status, p.title, ap.full_legal_name, ap.email, a.submitted_at;
$$ LANGUAGE SQL STABLE;

COMMENT ON FUNCTION get_application_details IS 'Helper to retrieve complete application details with document status';

-- =====================================================================
-- SCHEMA VERIFICATION CHECKLIST
-- =====================================================================
-- After running this migration, verify:
-- 1. ✓ 7 tables created: programmes, applicants, academic_backgrounds, 
--       completed_programmes, postgraduate_specializations, applications, application_documents
-- 2. ✓ 5 programmes inserted: basic, diploma, bsc, postgraduate, proficiency
-- 3. ✓ Relationships: Foreign keys to programmes and applicants
-- 4. ✓ Constraints: Email, phone, graduation year validation
-- 5. ✓ Unique indexes: Reference numbers, one-per-programme applications
-- 6. ✓ Performance indexes: Created for common queries
-- 7. ✓ RLS policies: Enabled and configured (see ADMISSIONS_RLS_POLICIES.sql)
-- 8. ✓ Helper function: get_application_details available
-- 9. ✓ Document types: passport_photograph, o_level_results, basic_certificate, 
--       diploma_certificate, postgraduate_credential
--
-- Next: Set up Supabase Storage bucket "documents" with upload policies
-- =====================================================================
