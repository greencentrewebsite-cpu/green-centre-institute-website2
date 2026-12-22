-- Apply after 20261125000000_admissions.sql. No existing records are deleted.
BEGIN;

ALTER TABLE public.applications
  ADD COLUMN IF NOT EXISTS submission_key uuid,
  ADD COLUMN IF NOT EXISTS submission_hash text,
  ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS notification_status text NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS notification_attempted_at timestamptz;

CREATE UNIQUE INDEX IF NOT EXISTS applications_submission_key_idx
  ON public.applications(submission_key) WHERE submission_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS applications_payment_status_idx
  ON public.applications(payment_status);
CREATE INDEX IF NOT EXISTS applicants_email_idx ON public.applicants(email);
CREATE INDEX IF NOT EXISTS applicants_name_idx ON public.applicants(full_legal_name);

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.applications'::regclass AND conname = 'applications_payment_status_check') THEN
    ALTER TABLE public.applications ADD CONSTRAINT applications_payment_status_check
      CHECK (payment_status IN ('pending', 'verified'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.applications'::regclass AND conname = 'applications_notification_status_check') THEN
    ALTER TABLE public.applications ADD CONSTRAINT applications_notification_status_check
      CHECK (notification_status IN ('pending', 'sending', 'sent', 'failed'));
  END IF;
END;
$$;

CREATE TABLE IF NOT EXISTS public.registration_admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.registration_audit_log (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  application_id uuid NOT NULL REFERENCES public.applications(id) ON DELETE RESTRICT,
  actor_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  action text NOT NULL,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS registration_audit_application_idx
  ON public.registration_audit_log(application_id, created_at DESC);

ALTER TABLE public.registration_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registration_audit_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.registration_admins, public.registration_audit_log FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.registration_admins TO authenticated;
GRANT ALL ON public.registration_admins, public.registration_audit_log TO service_role;
DROP POLICY IF EXISTS registration_admins_read_self ON public.registration_admins;
CREATE POLICY registration_admins_read_self ON public.registration_admins
  FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

-- Only the server service role may execute these operations.
CREATE OR REPLACE FUNCTION public.submit_registration(
  p_key uuid, p_hash text, p_application_id uuid, p_values jsonb, p_documents jsonb
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
DECLARE
  existing public.applications%ROWTYPE;
  applicant_uuid uuid;
  reference text;
  doc jsonb;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended(p_key::text, 0));
  SELECT * INTO existing FROM public.applications WHERE submission_key = p_key;
  IF FOUND THEN
    IF existing.submission_hash IS DISTINCT FROM p_hash THEN
      RETURN jsonb_build_object('conflict', true);
    END IF;
    RETURN jsonb_build_object('created', false, 'id', existing.id,
      'referenceNumber', existing.reference_number, 'notificationStatus', existing.notification_status);
  END IF;

  INSERT INTO public.applicants
    (full_legal_name, email, phone, whatsapp, residential_address, state_or_region, city, country)
  VALUES (p_values->>'fullName', p_values->>'email', p_values->>'phone', p_values->>'whatsapp',
    p_values->>'residentialAddress', '', '', p_values->>'country')
  RETURNING id INTO applicant_uuid;

  INSERT INTO public.academic_backgrounds
    (applicant_id, highest_qualification, educational_qualifications, o_level_subjects, previous_institution)
  VALUES (applicant_uuid, p_values->>'qualifications', p_values->>'qualifications',
    p_values->'oLevelSubjects', p_values->>'previousInstitution');

  INSERT INTO public.applications
    (id, applicant_id, programme_id, application_route, status, submission_key, submission_hash)
  VALUES (p_application_id, applicant_uuid, p_values->>'programmeId', p_values->>'applicationRoute',
    'submitted', p_key, p_hash);

  -- Generate the reference only after the application row has been inserted.
  reference := 'GCI-' || to_char(now(), 'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 16));
  UPDATE public.applications SET reference_number = reference WHERE id = p_application_id;

  FOR doc IN SELECT * FROM jsonb_array_elements(p_documents) LOOP
    INSERT INTO public.application_documents
      (application_id, document_type, file_name, file_size, mime_type, storage_path)
    VALUES (p_application_id, doc->>'document_type', doc->>'file_name',
      (doc->>'file_size')::integer, doc->>'mime_type', doc->>'storage_path');
  END LOOP;
  RETURN jsonb_build_object('created', true, 'id', p_application_id,
    'referenceNumber', reference, 'notificationStatus', 'pending');
END;
$$;

CREATE OR REPLACE FUNCTION public.update_registration_admin(
  p_application_id uuid, p_actor uuid, p_status text, p_payment_status text, p_notes text
)
RETURNS boolean
LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
DECLARE
  old_record public.applications%ROWTYPE;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.registration_admins WHERE user_id = p_actor) THEN
    RAISE EXCEPTION 'registration administrator required';
  END IF;
  IF p_status NOT IN ('submitted', 'under_review', 'approved', 'rejected', 'enrolled')
    OR p_payment_status NOT IN ('pending', 'verified') OR length(p_notes) > 5000 THEN
    RAISE EXCEPTION 'invalid registration update';
  END IF;
  SELECT * INTO old_record FROM public.applications WHERE id = p_application_id FOR UPDATE;
  IF NOT FOUND THEN RETURN false; END IF;
  UPDATE public.applications SET status = p_status, payment_status = p_payment_status,
    notes = p_notes, updated_at = now() WHERE id = p_application_id;
  INSERT INTO public.registration_audit_log(application_id, actor_id, action, details)
    VALUES (p_application_id, p_actor, 'registration_updated',
      jsonb_build_object('old_status', old_record.status, 'new_status', p_status,
        'old_payment_status', old_record.payment_status, 'new_payment_status', p_payment_status,
        'notes_changed', old_record.notes IS DISTINCT FROM p_notes));
  RETURN true;
END;
$$;

CREATE OR REPLACE FUNCTION public.claim_registration_notification(p_application_id uuid, p_actor uuid DEFAULT NULL)
RETURNS boolean
LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
DECLARE claimed uuid;
BEGIN
  IF p_actor IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.registration_admins WHERE user_id = p_actor) THEN
    RAISE EXCEPTION 'registration administrator required';
  END IF;
  UPDATE public.applications SET notification_status = 'sending', notification_attempted_at = now()
    WHERE id = p_application_id AND (
      notification_status IN ('pending', 'failed')
      OR (notification_status = 'sending' AND notification_attempted_at < now() - interval '5 minutes')
    ) RETURNING id INTO claimed;
  IF claimed IS NOT NULL AND p_actor IS NOT NULL THEN
    INSERT INTO public.registration_audit_log(application_id, actor_id, action)
      VALUES (p_application_id, p_actor, 'notification_retry');
  END IF;
  RETURN claimed IS NOT NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_registration(uuid, text, uuid, jsonb, jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_registration_admin(uuid, uuid, text, text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.claim_registration_notification(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_registration(uuid, text, uuid, jsonb, jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION public.update_registration_admin(uuid, uuid, text, text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.claim_registration_notification(uuid, uuid) TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.registration_audit_log_id_seq TO service_role;

COMMIT;
