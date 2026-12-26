-- Administracion del catalogo de regalos e imagenes multiples.
BEGIN;

ALTER TABLE public.regalos
  ADD COLUMN IF NOT EXISTS image_urls text[] NOT NULL DEFAULT '{}';

UPDATE public.regalos
SET image_urls = ARRAY[image_url]
WHERE image_url IS NOT NULL AND image_url <> '' AND cardinality(image_urls) = 0;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('regalos-matias', 'regalos-matias', true, 5242880, ARRAY['image/jpeg','image/png','image/webp'])
ON CONFLICT (id) DO UPDATE SET public = true, file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg','image/png','image/webp'];

DROP POLICY IF EXISTS "Public can view Matias gift images" ON storage.objects;
CREATE POLICY "Public can view Matias gift images"
ON storage.objects FOR SELECT TO public
USING (bucket_id = 'regalos-matias');

DROP POLICY IF EXISTS "Admins can upload Matias gift images" ON storage.objects;
CREATE POLICY "Admins can upload Matias gift images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'regalos-matias' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can update Matias gift images" ON storage.objects;
CREATE POLICY "Admins can update Matias gift images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'regalos-matias' AND public.is_admin())
WITH CHECK (bucket_id = 'regalos-matias' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can delete Matias gift images" ON storage.objects;
CREATE POLICY "Admins can delete Matias gift images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'regalos-matias' AND public.is_admin());

CREATE OR REPLACE FUNCTION public.consultar_catalogo_regalos(p_codigo text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_invitacion_id uuid; v_result jsonb;
BEGIN
  SELECT id INTO v_invitacion_id FROM public.invitaciones WHERE codigo = p_codigo;
  IF v_invitacion_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'mensaje', 'La invitación no es válida.');
  END IF;
  SELECT jsonb_build_object('success', true, 'regalos', COALESCE(jsonb_agg(
    jsonb_build_object(
      'id', g.id, 'nombre', g.nombre, 'descripcion', g.descripcion,
      'categoria', g.categoria, 'image_url', g.image_url,
      'image_urls', COALESCE(g.image_urls, '{}'::text[]),
      'cantidad_total', g.cantidad_total,
      'reservados', COALESCE(r.reservados, 0),
      'disponibles', GREATEST(g.cantidad_total - COALESCE(r.reservados, 0), 0),
      'reservado', COALESCE(r.reservados, 0) >= g.cantidad_total AND g.cantidad_total > 0,
      'seleccionado_por_mi', COALESCE(r.seleccionado_por_mi, false)
    ) ORDER BY g.nombre
  ), '[]'::jsonb)) INTO v_result
  FROM public.regalos g
  LEFT JOIN LATERAL (
    SELECT count(*)::integer AS reservados,
           bool_or(rr.invitacion_id = v_invitacion_id) AS seleccionado_por_mi
    FROM public.reservas_regalos rr WHERE rr.regalo_id = g.id
  ) r ON true;
  RETURN v_result;
END; $$;

GRANT EXECUTE ON FUNCTION public.consultar_catalogo_regalos(text) TO anon, authenticated;
COMMIT;
