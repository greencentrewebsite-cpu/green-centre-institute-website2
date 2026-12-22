BEGIN;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'documents' OR name = 'documents') THEN
    RAISE EXCEPTION 'A documents bucket already exists. Review its contents and policies before applying this migration.';
  END IF;
END;
$$;

CREATE TABLE public.programmes (
  id text PRIMARY KEY CHECK (id IN ('basic', 'diploma', 'bsc', 'postgraduate', 'proficiency')),
  title varchar(250) NOT NULL UNIQUE,
  route varchar(50) NOT NULL UNIQUE,
  overview text NOT NULL,
  duration varchar(250) NOT NULL,
  description text NOT NULL,
  image_url varchar(500),
  image_alt text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.applicants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_legal_name varchar(150) NOT NULL,
  date_of_birth date,
  gender varchar(100),
  email varchar(254) NOT NULL CHECK (email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  phone text NOT NULL CHECK (length(regexp_replace(phone, '\D', '', 'g')) BETWEEN 7 AND 20),
  whatsapp text NOT NULL CHECK (length(regexp_replace(whatsapp, '\D', '', 'g')) BETWEEN 7 AND 20),
  residential_address varchar(500) NOT NULL,
  state_or_region varchar(250) NOT NULL,
  city varchar(250) NOT NULL DEFAULT '',
  country varchar(250) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.academic_backgrounds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  applicant_id uuid NOT NULL UNIQUE REFERENCES public.applicants(id) ON DELETE CASCADE,
  highest_qualification text,
  educational_qualifications text,
  o_level_subjects jsonb NOT NULL DEFAULT '[]'::jsonb,
  previous_institution varchar(250),
  field_of_study varchar(250),
  graduation_year integer CHECK (graduation_year IS NULL OR graduation_year BETWEEN 1900 AND EXTRACT(YEAR FROM now())::integer),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.completed_programmes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  applicant_id uuid NOT NULL REFERENCES public.applicants(id) ON DELETE CASCADE,
  programme_id text NOT NULL REFERENCES public.programmes(id) ON DELETE RESTRICT,
  completed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (applicant_id, programme_id)
);

CREATE TABLE public.postgraduate_specializations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code varchar(100) NOT NULL UNIQUE,
  title varchar(250) NOT NULL UNIQUE,
  description text,
  duration varchar(50),
  document_requirements text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  applicant_id uuid NOT NULL REFERENCES public.applicants(id) ON DELETE CASCADE,
  programme_id text NOT NULL REFERENCES public.programmes(id) ON DELETE RESTRICT,
  postgraduate_specialization_id uuid REFERENCES public.postgraduate_specializations(id) ON DELETE SET NULL,
  postgraduate_specialization_other varchar(250),
  application_route varchar(50) NOT NULL DEFAULT 'standard',
  reference_number varchar(100) UNIQUE,
  status varchar(50) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'under_review', 'approved', 'rejected', 'enrolled')),
  submitted_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  additional_information text CHECK (additional_information IS NULL OR length(additional_information) <= 2000),
  notes text,
  CONSTRAINT application_route_values CHECK (
    (programme_id = 'diploma' AND application_route IN ('standard', 'alternative')) OR
    (programme_id = 'bsc' AND application_route IN ('standard', 'direct-entry')) OR
    (programme_id NOT IN ('diploma', 'bsc') AND application_route = 'standard')
  ),
  CONSTRAINT postgrad_specialization_required CHECK (
    programme_id = 'postgraduate' OR
    (postgraduate_specialization_id IS NULL AND postgraduate_specialization_other IS NULL)
  )
);

CREATE TABLE public.application_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  document_type varchar(50) NOT NULL CHECK (document_type IN ('passport_photograph', 'o_level_results', 'basic_certificate', 'diploma_certificate', 'postgraduate_credential')),
  file_name varchar(500) NOT NULL,
  file_size integer NOT NULL CHECK (file_size > 0 AND file_size <= 10485760),
  mime_type varchar(100) NOT NULL CHECK (mime_type IN ('application/pdf', 'image/jpeg', 'image/png')),
  storage_path varchar(500) NOT NULL,
  uploaded_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_applications_programme_id ON public.applications(programme_id);
CREATE INDEX idx_applications_postgrad_specialization_id ON public.applications(postgraduate_specialization_id);
CREATE INDEX idx_applications_applicant_id ON public.applications(applicant_id);
CREATE INDEX idx_applications_status ON public.applications(status);
CREATE INDEX idx_applications_route ON public.applications(application_route);
CREATE INDEX idx_applications_submitted_at ON public.applications(submitted_at DESC);
CREATE INDEX idx_application_documents_application_id ON public.application_documents(application_id);

INSERT INTO public.programmes (id, title, route, overview, duration, description, image_url, image_alt) VALUES
  ('basic', 'BASIC PROFESSIONAL CERTIFICATE PROGRAM IN NATURAL MEDICINE AND TCM', '/programmes/basic', 'This program is aimed at bringing students/practitioners to basic knowledge of Natural/Traditional Medicine practice.', '6 months', 'Lectures, assignments, practicals and group research activities. Online and physical classes. No O-Level result is required.', '/images/programmes/Basic Programme.jpg', 'Students writing in a natural medicine classroom'),
  ('diploma', 'DIPLOMA IN NATURAL AND COMPLEMENTARY MEDICINE', '/programmes/diploma', 'This is a full Academic Diploma certificate program which is aimed at making sure that students/practitioners come to terms with the National and International requirements for the practice of Natural Medicine.', '16 months regular; 10 months for Basic Professional Certificate holders', 'Lectures, assignments, practicals, field research works, individual research on ethnomedicine and other related academic activities. Online and physical classes.', '/images/programmes/Graduates in Green and Blue Rows.jpg', 'Graduates gathered in rows'),
  ('bsc', 'DEGREE PROGRAM (B.SC IN PUBLIC HEALTH AND COMPLEMENTARY MEDICINE)', '/programmes/bsc', 'This programme is an integration of public health knowledge and complementary medicine.', 'Four years regular; two years for Diploma certificate holders through direct entry', 'Lectures, practicals, research tours, laboratory practicals, clinicals and other related activities. Online and physical classes.', '/images/programmes/bsc programme.JPG', 'A group in white coats outside the Nigeria Natural Medicine Development Agency'),
  ('postgraduate', 'POSTGRADUATE PROGRAMS', '/programmes/postgraduate', 'This programme covers various Natural Medicine and other medicinal specialisations. Some programmes may run concurrently depending on the applicant''s application. Programmes run in ICT University and other affiliate universities around the world.', 'Depends on the selected programme; no fixed duration is specified', 'Requirements depend on the relevant previous qualification and selected programme.', '/images/programmes/post graduate programme.jpg', 'Graduates in academic dress at a ceremony'),
  ('proficiency', 'OTHER CERTIFICATES PROGRAMS (Proficiency)', '/programmes/proficiency', 'This is a short-term specialty training in other areas of Natural Medicine.', '6 weeks', 'Purely practical. No academic qualification or O-Level requirement.', '/images/programmes/Herbal Medicine Laboratory Research.jpg', 'Students learning in a herbal medicine laboratory');

INSERT INTO public.postgraduate_specializations (code, title) VALUES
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
  ('other-related-specialisations', 'Other related specialisations');

ALTER TABLE public.programmes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.postgraduate_specializations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applicants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_backgrounds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.completed_programmes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY programmes_public_read ON public.programmes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY postgrad_specializations_public_read ON public.postgraduate_specializations FOR SELECT TO anon, authenticated USING (true);

REVOKE ALL ON public.applicants, public.academic_backgrounds, public.completed_programmes, public.applications, public.application_documents FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.programmes, public.postgraduate_specializations FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.programmes, public.postgraduate_specializations TO anon, authenticated;
GRANT ALL ON public.programmes, public.postgraduate_specializations, public.applicants, public.academic_backgrounds, public.completed_programmes, public.applications, public.application_documents TO service_role;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('documents', 'documents', false, 10485760, ARRAY['application/pdf', 'image/jpeg', 'image/png']);

CREATE POLICY admissions_documents_restrict_browser_access ON storage.objects
  AS RESTRICTIVE FOR ALL TO anon, authenticated
  USING (bucket_id <> 'documents')
  WITH CHECK (bucket_id <> 'documents');

COMMIT;