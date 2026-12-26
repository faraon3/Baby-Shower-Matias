-- Permisos CRUD del catalogo: solo administradores autenticados pueden modificar regalos.
BEGIN;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.regalos TO authenticated;
DROP POLICY IF EXISTS "Admins can manage Matias gifts" ON public.regalos;
CREATE POLICY "Admins can manage Matias gifts"
ON public.regalos
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());
COMMIT;
