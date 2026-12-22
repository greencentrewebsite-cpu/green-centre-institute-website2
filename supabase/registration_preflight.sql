-- Read-only inspection for the registration migrations.
-- Run only in the SQL Editor for project dlswgmxfntmlpgcavgxv.
-- This does not read applicant records or modify database objects.
WITH registration_names(name) AS (
  VALUES
    ('programmes'),
    ('applicants'),
    ('academic_backgrounds'),
    ('completed_programmes'),
    ('postgraduate_specializations'),
    ('applications'),
    ('application_documents'),
    ('registration_admins'),
    ('registration_audit_log')
)
SELECT jsonb_build_object(
  'relations', (
    SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY r.name), '[]'::jsonb)
    FROM (
      SELECT n.name, c.relkind, c.relrowsecurity AS rls_enabled,
             c.relforcerowsecurity AS rls_forced
      FROM registration_names n
      LEFT JOIN pg_namespace s ON s.nspname = 'public'
      LEFT JOIN pg_class c ON c.relnamespace = s.oid AND c.relname = n.name
    ) r
  ),
  'columns', (
    SELECT coalesce(jsonb_agg(to_jsonb(c) ORDER BY c.table_name, c.ordinal_position), '[]'::jsonb)
    FROM (
      SELECT table_name, ordinal_position, column_name, data_type, udt_name,
             is_nullable, column_default
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name IN (SELECT name FROM registration_names)
    ) c
  ),
  'constraints', (
    SELECT coalesce(jsonb_agg(to_jsonb(c) ORDER BY c.table_name, c.constraint_name), '[]'::jsonb)
    FROM (
      SELECT t.relname AS table_name, con.conname AS constraint_name,
             pg_get_constraintdef(con.oid) AS definition
      FROM pg_constraint con
      JOIN pg_class t ON t.oid = con.conrelid
      JOIN pg_namespace s ON s.oid = t.relnamespace
      WHERE s.nspname = 'public'
        AND t.relname IN (SELECT name FROM registration_names)
    ) c
  ),
  'indexes', (
    SELECT coalesce(jsonb_agg(to_jsonb(i) ORDER BY i.tablename, i.indexname), '[]'::jsonb)
    FROM (
      SELECT tablename, indexname, indexdef
      FROM pg_indexes
      WHERE schemaname = 'public'
        AND tablename IN (SELECT name FROM registration_names)
    ) i
  ),
  'policies', (
    SELECT coalesce(jsonb_agg(to_jsonb(p) ORDER BY p.schemaname, p.tablename, p.policyname), '[]'::jsonb)
    FROM (
      SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
      FROM pg_policies
      WHERE (schemaname = 'public' AND tablename IN (SELECT name FROM registration_names))
         OR (schemaname = 'storage' AND tablename = 'objects')
    ) p
  ),
  'table_grants', (
    SELECT coalesce(jsonb_agg(to_jsonb(g) ORDER BY g.table_name, g.grantee, g.privilege_type), '[]'::jsonb)
    FROM (
      SELECT table_name, grantee, privilege_type
      FROM information_schema.table_privileges
      WHERE table_schema = 'public'
        AND table_name IN (SELECT name FROM registration_names)
    ) g
  ),
  'functions', (
    SELECT coalesce(jsonb_agg(to_jsonb(f) ORDER BY f.name, f.arguments), '[]'::jsonb)
    FROM (
      SELECT p.proname AS name, pg_get_function_identity_arguments(p.oid) AS arguments,
             p.prosecdef AS security_definer, p.proacl AS privileges
      FROM pg_proc p
      JOIN pg_namespace s ON s.oid = p.pronamespace
      WHERE s.nspname = 'public'
        AND p.proname IN ('submit_registration', 'update_registration_admin', 'claim_registration_notification')
    ) f
  ),
  'documents_buckets', (
    SELECT coalesce(jsonb_agg(to_jsonb(b) ORDER BY b.id), '[]'::jsonb)
    FROM (
      SELECT id, name, public, file_size_limit, allowed_mime_types
      FROM storage.buckets
      WHERE id = 'documents' OR name = 'documents'
    ) b
  ),
  'migration_history_table_exists',
    to_regclass('supabase_migrations.schema_migrations') IS NOT NULL
) AS registration_preflight;
