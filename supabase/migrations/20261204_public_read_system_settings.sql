-- Allow anonymous and authenticated clients to read public maintenance and registration flags
DROP POLICY IF EXISTS "Public can read maintenance and registration settings" ON public.system_settings;
CREATE POLICY "Public can read maintenance and registration settings"
ON public.system_settings FOR SELECT
TO anon, authenticated
USING (key IN ('MAINTENANCE_MODE', 'REGISTRATION_OPEN'));
