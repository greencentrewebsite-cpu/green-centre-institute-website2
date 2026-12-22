-- Events management: safe to apply to the existing Supabase project.
-- Public reads are limited to published, ongoing, and completed events.
-- Only users explicitly listed in event_admins can manage events or flyers.

CREATE TABLE IF NOT EXISTS public.event_admins (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL CHECK (category IN (
    'Basic programmes',
    'Diploma programmes',
    'BSc programmes',
    'Master''s programmes',
    'Postgraduate lectures',
    'Training sessions',
    'Workshops',
    'Seminars',
    'Other institutional activities'
  )),
  description TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ,
  venue VARCHAR(300) NOT NULL,
  online_meeting_details TEXT,
  flyer_path VARCHAR(500),
  status VARCHAR(20) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'ongoing', 'unpublished', 'completed')),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT events_end_after_start CHECK (ends_at IS NULL OR ends_at > starts_at)
);

CREATE INDEX IF NOT EXISTS events_status_start_idx
  ON public.events(status, starts_at);

ALTER TABLE public.event_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_event_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.event_admins
    WHERE user_id = (SELECT auth.uid())
  );
$$;

REVOKE ALL ON FUNCTION public.is_event_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_event_admin() TO anon, authenticated;

DROP POLICY IF EXISTS event_admins_read_self ON public.event_admins;
CREATE POLICY event_admins_read_self ON public.event_admins
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS events_public_or_admin_read ON public.events;
CREATE POLICY events_public_or_admin_read ON public.events
  FOR SELECT TO anon, authenticated
  USING (
    status IN ('published', 'ongoing', 'completed')
    OR public.is_event_admin()
  );

DROP POLICY IF EXISTS events_admin_insert ON public.events;
CREATE POLICY events_admin_insert ON public.events
  FOR INSERT TO authenticated
  WITH CHECK (
    public.is_event_admin()
    AND created_by = (SELECT auth.uid())
  );

DROP POLICY IF EXISTS events_admin_update ON public.events;
CREATE POLICY events_admin_update ON public.events
  FOR UPDATE TO authenticated
  USING (public.is_event_admin())
  WITH CHECK (public.is_event_admin());

DROP POLICY IF EXISTS events_admin_delete ON public.events;
CREATE POLICY events_admin_delete ON public.events
  FOR DELETE TO authenticated
  USING (public.is_event_admin());

GRANT SELECT ON public.events TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.events TO authenticated;
GRANT SELECT ON public.event_admins TO authenticated;

INSERT INTO storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
VALUES (
  'event-flyers',
  'event-flyers',
  FALSE,
  8388608,
  ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = FALSE,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS event_flyers_public_published_read ON storage.objects;
CREATE POLICY event_flyers_public_published_read ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (
    bucket_id = 'event-flyers'
    AND (
      public.is_event_admin()
      OR EXISTS (
        SELECT 1
        FROM public.events
        WHERE events.flyer_path = storage.objects.name
          AND events.status IN ('published', 'ongoing', 'completed')
      )
    )
  );

DROP POLICY IF EXISTS event_flyers_admin_insert ON storage.objects;
CREATE POLICY event_flyers_admin_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'event-flyers'
    AND public.is_event_admin()
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::TEXT
  );

DROP POLICY IF EXISTS event_flyers_admin_update ON storage.objects;
CREATE POLICY event_flyers_admin_update ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'event-flyers' AND public.is_event_admin())
  WITH CHECK (bucket_id = 'event-flyers' AND public.is_event_admin());

DROP POLICY IF EXISTS event_flyers_admin_delete ON storage.objects;
CREATE POLICY event_flyers_admin_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'event-flyers' AND public.is_event_admin());

-- After creating an administrator account in Supabase Auth, authorize it with:
-- INSERT INTO public.event_admins (user_id)
-- VALUES ('<AUTH_USER_UUID>')
-- ON CONFLICT (user_id) DO NOTHING;
