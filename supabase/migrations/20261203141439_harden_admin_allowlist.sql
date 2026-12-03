-- Let an authenticated user check only their own allowlist entry; do not use a definer function.
GRANT USAGE ON SCHEMA private TO authenticated;
GRANT SELECT ON TABLE private.admin_emails TO authenticated;

DROP POLICY IF EXISTS "Admins can read their own allowlist entry" ON private.admin_emails;
CREATE POLICY "Admins can read their own allowlist entry"
  ON private.admin_emails
  FOR SELECT
  TO authenticated
  USING (email = lower(coalesce(auth.jwt() ->> 'email', '')));

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM private.admin_emails AS admins
    WHERE lower(admins.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
