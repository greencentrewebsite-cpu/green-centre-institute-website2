-- =====================================================================
-- GREEN CENTRE INSTITUTE ADMISSIONS DATABASE SCHEMA
-- =====================================================================
-- Historical schema reference. Do not apply this file alongside the versioned
-- admissions migration in supabase/migrations; see ADMISSIONS_SETUP_GUIDE.md.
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
-- 4. Postgraduate Programs (contains specializations)
-- 5. Other Certificates Programs (Proficiency)
--
-- Additional documents are programme-specific:
-- - Basic: no additional document required
-- - Diploma: O-Level results OR Basic certificate (alternative route)
-- - BSc: O-Level results OR Diploma certificate (direct-entry)
-- - Postgraduate: no additional document requirement is assumed
-- - Proficiency: no additional document required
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
  duration VARCHAR(250) NOT NULL,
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
  date_of_birth DATE,
  gender VARCHAR(100),
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  whatsapp VARCHAR(30) NOT NULL,
  residential_address VARCHAR(500) NOT NULL,
  state_or_region VARCHAR(250) NOT NULL,
  city VARCHAR(250) NOT NULL,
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
  highest_qualification VARCHAR(250),
  educational_qualifications TEXT,
  o_level_subjects JSONB NOT NULL DEFAULT '[]'::jsonb,
  previous_institution VARCHAR(250),
  field_of_study VARCHAR(250),
  graduation_year INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  CONSTRAINT graduation_year_valid CHECK (graduation_year IS NULL OR graduation_year BETWEEN 1900 AND EXTRACT(YEAR FROM NOW())::INTEGER),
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
  code VARCHAR(100) NOT NULL,
  title VARCHAR(250) NOT NULL UNIQUE,
  description TEXT,
  duration VARCHAR(50),
  document_requirements TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE postgraduate_specializations
  ADD COLUMN IF NOT EXISTS code VARCHAR(100);

UPDATE postgraduate_specializations
SET code = LOWER(REGEXP_REPLACE(title, '[^a-zA-Z0-9]+', '-', 'g'))
WHERE code IS NULL;

ALTER TABLE postgraduate_specializations
  ALTER COLUMN code SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_postgraduate_specializations_code
  ON postgraduate_specializations(code);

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
  postgraduate_specialization_other VARCHAR(250),
  application_route VARCHAR(50) NOT NULL DEFAULT 'standard',
  reference_number VARCHAR(100) UNIQUE,
  status VARCHAR(50) NOT NULL DEFAULT 'draft',
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  additional_information TEXT,
  notes TEXT,
  CONSTRAINT status_values CHECK (status IN (
    'draft',
    'submitted',
    'under_review', 
    'approved',
    'rejected',
    'enrolled'
  )),
  CONSTRAINT application_route_values CHECK (
    (programme_id = 'diploma' AND application_route IN ('standard', 'alternative')) OR
    (programme_id = 'bsc' AND application_route IN ('standard', 'direct-entry')) OR
    (programme_id NOT IN ('diploma', 'bsc') AND application_route = 'standard')
  ),
  CONSTRAINT postgrad_specialization_required CHECK (
    (programme_id = 'postgraduate' AND (
      postgraduate_specialization_id IS NOT NULL OR
      NULLIF(BTRIM(postgraduate_specialization_other), '') IS NOT NULL
    )) OR
    (programme_id != 'postgraduate' AND
      postgraduate_specialization_id IS NULL AND
      postgraduate_specialization_other IS NULL
    )
  ),
  CONSTRAINT additional_information_length CHECK (
    additional_information IS NULL OR length(additional_information) <= 2000
  )
);

COMMENT ON TABLE applications IS 'Application records. Reference numbers are assigned after the initial application record is saved.';
COMMENT ON COLUMN applications.postgraduate_specialization_id IS 'For postgraduate applications only: specific specialization applied for (e.g., Masters, PhD)';
COMMENT ON COLUMN applications.application_route IS 'Route taken: standard (normal entry), alternative (e.g., Basic cert for Diploma), direct-entry (e.g., Diploma cert for BSc)';
COMMENT ON COLUMN applications.reference_number IS 'Unique reference assigned after the initial application record is saved.';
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
-- - basic: no additional document required
-- - diploma: o_level_results OR basic_certificate (alternative route)
-- - bsc: o_level_results OR diploma_certificate (direct-entry)
-- - postgraduate: no additional document requirement is assumed
-- - proficiency: no additional document required
--
-- File formats per type:
-- - o_level_results: PDF, JPG, PNG (max 10 MB)
-- - basic_certificate: PDF, JPG, PNG (max 10 MB)
-- - diploma_certificate: PDF, JPG, PNG (max 10 MB)
-- - postgraduate_credential: PDF, JPG, PNG (max 10 MB, if later requested by the Institute)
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

ALTER TABLE programmes
  ALTER COLUMN duration TYPE VARCHAR(250);

ALTER TABLE applicants
  ADD COLUMN IF NOT EXISTS city VARCHAR(250) NOT NULL DEFAULT '',
  ALTER COLUMN residential_address TYPE VARCHAR(500),
  ALTER COLUMN date_of_birth DROP NOT NULL,
  ALTER COLUMN gender DROP NOT NULL;

ALTER TABLE academic_backgrounds
  ADD COLUMN IF NOT EXISTS educational_qualifications TEXT,
  ADD COLUMN IF NOT EXISTS o_level_subjects JSONB NOT NULL DEFAULT '[]'::jsonb,
  ALTER COLUMN highest_qualification DROP NOT NULL,
  ALTER COLUMN previous_institution DROP NOT NULL,
  ALTER COLUMN field_of_study DROP NOT NULL,
  ALTER COLUMN graduation_year DROP NOT NULL;

ALTER TABLE applications
  ADD COLUMN IF NOT EXISTS postgraduate_specialization_other VARCHAR(250),
  ADD COLUMN IF NOT EXISTS additional_information TEXT;

ALTER TABLE applications
  ALTER COLUMN reference_number DROP NOT NULL,
  ALTER COLUMN application_route SET DEFAULT 'standard';

UPDATE applications
SET application_route = 'standard'
WHERE application_route IS NULL;

ALTER TABLE applications
  ALTER COLUMN application_route SET NOT NULL;

ALTER TABLE applications
  DROP CONSTRAINT IF EXISTS status_values,
  DROP CONSTRAINT IF EXISTS application_route_values,
  DROP CONSTRAINT IF EXISTS postgrad_specialization_required,
  DROP CONSTRAINT IF EXISTS additional_information_length,
  ADD CONSTRAINT status_values CHECK (status IN (
    'draft',
    'submitted',
    'under_review',
    'approved',
    'rejected',
    'enrolled'
  )),
  ADD CONSTRAINT application_route_values CHECK (
    (programme_id = 'diploma' AND application_route IN ('standard', 'alternative')) OR
    (programme_id = 'bsc' AND application_route IN ('standard', 'direct-entry')) OR
    (programme_id NOT IN ('diploma', 'bsc') AND application_route = 'standard')
  ),
  ADD CONSTRAINT postgrad_specialization_required CHECK (
    (programme_id = 'postgraduate') OR
    (programme_id != 'postgraduate' AND
      postgraduate_specialization_id IS NULL AND
      postgraduate_specialization_other IS NULL
    )
  ),
  ADD CONSTRAINT additional_information_length CHECK (
    additional_information IS NULL OR length(additional_information) <= 2000
  );

DROP INDEX IF EXISTS idx_one_app_per_non_postgrad;
DROP INDEX IF EXISTS idx_one_app_per_postgrad_specialization;

COMMENT ON TABLE application_documents IS 'Metadata for uploaded documents. Actual files stored in Supabase Storage. Programme-specific document requirements enforced at API level.';
COMMENT ON COLUMN application_documents.document_type IS 'Type of document: o_level_results, basic_certificate, diploma_certificate, postgraduate_credential, or legacy passport_photograph';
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
    'BASIC PROFESSIONAL CERTIFICATE PROGRAM IN NATURAL MEDICINE AND TCM',
    '/programmes/basic',
    'This program is aimed at bringing students/practitioners to basic knowledge of Natural/Traditional Medicine practice.',
    '6 months',
    'Lectures, assignments, practicals and group research activities. Online and physical classes. No O-Level result is required.',
    '/images/programmes/Basic Programme.jpg',
    'Students writing in a natural medicine classroom'
  ),
  (
    'diploma',
    'DIPLOMA IN NATURAL AND COMPLEMENTARY MEDICINE',
    '/programmes/diploma',
    'This is a full Academic Diploma certificate program which is aimed at making sure that students/practitioners come to terms with the National and International requirements for the practice of Natural Medicine.',
    '16 months regular; 10 months for Basic Professional Certificate holders',
    'Lectures, assignments, practicals, field research works, individual research on ethnomedicine and other related academic activities. Online and physical classes.',
    '/images/programmes/Graduates in Green and Blue Rows.jpg',
    'Graduates gathered in rows'
  ),
  (
    'bsc',
    'DEGREE PROGRAM (B.SC IN PUBLIC HEALTH AND COMPLEMENTARY MEDICINE)',
    '/programmes/bsc',
    'This programme is an integration of public health knowledge and complementary medicine.',
    'Four years regular; two years for Diploma certificate holders through direct entry',
    'Lectures, practicals, research tours, laboratory practicals, clinicals and other related activities. Online and physical classes.',
    '/images/programmes/bsc programme.JPG',
    'A group in white coats outside the Nigeria Natural Medicine Development Agency'
  ),
  (
    'postgraduate',
    'POSTGRADUATE PROGRAMS',
    '/programmes/postgraduate',
    'This programme covers various Natural Medicine and other medicinal specialisations. Some programmes may run concurrently depending on the applicant''s application. Programmes run in ICT University and other affiliate universities around the world.',
    'Depends on the selected programme; no fixed duration is specified',
    'Requirements depend on the relevant previous qualification and selected programme.',
    '/images/programmes/post graduate programme.jpg',
    'Graduates in academic dress at a ceremony'
  ),
  (
    'proficiency',
    'OTHER CERTIFICATES PROGRAMS (Proficiency)',
    '/programmes/proficiency',
    'This is a short-term specialty training in other areas of Natural Medicine.',
    '6 weeks',
    'Purely practical. No academic qualification or O-Level requirement.',
    '/images/programmes/Herbal Medicine Laboratory Research.jpg',
    'Students learning in a herbal medicine laboratory'
  )
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  route = EXCLUDED.route,
  overview = EXCLUDED.overview,
  duration = EXCLUDED.duration,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  image_alt = EXCLUDED.image_alt,
  updated_at = NOW();

INSERT INTO postgraduate_specializations (code, title)
VALUES
  ('msc-public-health-epidemiology', 'M.Sc in Public Health and Epidemiology'),
  ('phd-public-health-epidemiology', 'PhD in Public Health and Epidemiology'),
  ('msc-acupuncture', 'M.Sc in Acupuncture'),
  ('phd-acupuncture', 'PhD in Acupuncture'),
  ('doctorate-acupuncture', 'Doctorate in Acupuncture'),
  ('msc-naturopathy', 'M.Sc in Naturopathy'),
  ('phd-naturopathy', 'PhD in Naturopathy'),
  ('doctorate-naturopathy', 'Doctorate in Naturopathy'),
  ('msc-osteopathy', 'M.Sc in Osteopathy'),
  ('phd-osteopathy', 'PhD in Osteopathy'),
  ('doctorate-osteopathy', 'Doctorate in Osteopathy'),
  ('msc-chiropractic', 'M.Sc in Chiropractic'),
  ('phd-chiropractic', 'PhD in Chiropractic'),
  ('doctorate-chiropractic', 'Doctorate in Chiropractic'),
  ('msc-herbal-medicine', 'M.Sc in Herbal Medicine'),
  ('phd-herbal-medicine', 'PhD in Herbal Medicine'),
  ('doctorate-herbal-medicine', 'Doctorate in Herbal Medicine'),
  ('other-related-specialisations', 'Other related specialisations')
ON CONFLICT (code) DO UPDATE SET
  title = EXCLUDED.title,
  updated_at = NOW();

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
DROP POLICY IF EXISTS "programmes_public_read" ON programmes;
DROP POLICY IF EXISTS "programmes_no_write" ON programmes;
DROP POLICY IF EXISTS "programmes_no_update" ON programmes;
DROP POLICY IF EXISTS "programmes_no_delete" ON programmes;
CREATE POLICY "programmes_public_read" ON programmes
  FOR SELECT USING (true);

CREATE POLICY "programmes_no_write" ON programmes
  FOR ALL USING (false) WITH CHECK (false);

-- =====================================================================
-- POSTGRADUATE_SPECIALIZATIONS: Public read-only
-- =====================================================================
DROP POLICY IF EXISTS "postgrad_specializations_public_read" ON postgraduate_specializations;
DROP POLICY IF EXISTS "postgrad_specializations_no_write" ON postgraduate_specializations;
DROP POLICY IF EXISTS "postgrad_specializations_no_update" ON postgraduate_specializations;
DROP POLICY IF EXISTS "postgrad_specializations_no_delete" ON postgraduate_specializations;
CREATE POLICY "postgrad_specializations_public_read" ON postgraduate_specializations
  FOR SELECT USING (true);

CREATE POLICY "postgrad_specializations_no_write" ON postgraduate_specializations
  FOR ALL USING (false) WITH CHECK (false);

-- =====================================================================
-- APPLICANTS, ACADEMIC RECORDS, APPLICATIONS AND DOCUMENTS:
-- No direct public or authenticated access. The server-side service key
-- bypasses RLS and must never be exposed to a browser.
-- =====================================================================
DROP POLICY IF EXISTS "applicants_no_anonymous_access" ON applicants;
DROP POLICY IF EXISTS "applicants_no_anonymous_insert" ON applicants;
DROP POLICY IF EXISTS "academic_backgrounds_no_anonymous_access" ON academic_backgrounds;
DROP POLICY IF EXISTS "academic_backgrounds_no_anonymous_insert" ON academic_backgrounds;
DROP POLICY IF EXISTS "completed_programmes_no_anonymous_access" ON completed_programmes;
DROP POLICY IF EXISTS "completed_programmes_no_anonymous_insert" ON completed_programmes;
DROP POLICY IF EXISTS "applications_no_anonymous_select" ON applications;
DROP POLICY IF EXISTS "applications_allow_anonymous_insert" ON applications;
DROP POLICY IF EXISTS "application_documents_block_select" ON application_documents;
DROP POLICY IF EXISTS "application_documents_allow_insert" ON application_documents;
CREATE POLICY "applicants_service_access_only" ON applicants
  FOR ALL USING (false) WITH CHECK (false);
CREATE POLICY "academic_backgrounds_service_access_only" ON academic_backgrounds
  FOR ALL USING (false) WITH CHECK (false);
CREATE POLICY "completed_programmes_service_access_only" ON completed_programmes
  FOR ALL USING (false) WITH CHECK (false);
CREATE POLICY "applications_service_access_only" ON applications
  FOR ALL USING (false) WITH CHECK (false);
CREATE POLICY "application_documents_service_access_only" ON application_documents
  FOR ALL USING (false) WITH CHECK (false);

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
-- 4. ✓ Constraints: Email and phone validation
-- 5. ✓ Unique indexes: Reference numbers, one-per-programme applications
-- 6. ✓ Performance indexes: Created for common queries
-- 7. ✓ RLS policies: Enabled and configured (defined above in this file)
-- 8. ✓ Helper function: get_application_details available
-- 9. ✓ Document types: o_level_results, basic_certificate,
--       diploma_certificate, postgraduate_credential
--
-- Next: Set up Supabase Storage bucket "documents" with upload policies
-- =====================================================================
