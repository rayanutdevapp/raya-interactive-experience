-- Store public visitor feedback while keeping all reads restricted to approved admins.
CREATE SCHEMA IF NOT EXISTS private;

CREATE TABLE IF NOT EXISTS private.admin_emails (
  email text PRIMARY KEY CHECK (email = lower(trim(email)))
);

ALTER TABLE private.admin_emails ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE private.admin_emails FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS public.survey_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  awareness text NOT NULL CHECK (char_length(awareness) BETWEEN 2 AND 80),
  discovery_channels text[] NOT NULL DEFAULT '{}'::text[] CHECK (cardinality(discovery_channels) <= 5),
  favorite_product text CHECK (favorite_product IS NULL OR char_length(favorite_product) <= 80),
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  tags text[] NOT NULL DEFAULT '{}'::text[] CHECK (cardinality(tags) <= 5),
  comment text CHECK (comment IS NULL OR char_length(comment) <= 400),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS survey_responses_created_at_idx
  ON public.survey_responses (created_at DESC);

ALTER TABLE public.survey_responses ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.survey_responses FROM PUBLIC, anon, authenticated;
GRANT INSERT ON TABLE public.survey_responses TO anon, authenticated;
GRANT SELECT ON TABLE public.survey_responses TO authenticated;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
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

DROP POLICY IF EXISTS "Public can submit visitor feedback" ON public.survey_responses;
CREATE POLICY "Public can submit visitor feedback"
  ON public.survey_responses
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Approved admins can read visitor feedback" ON public.survey_responses;
CREATE POLICY "Approved admins can read visitor feedback"
  ON public.survey_responses
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Add approved administrator emails here after deployment, for example:
-- INSERT INTO private.admin_emails (email) VALUES (lower('admin@example.com'));
