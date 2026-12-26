-- Catalogo y reservas unicas de regalos para Baby Shower de Matias
-- Ejecutar una sola vez en Supabase SQL Editor.
BEGIN;

CREATE TABLE IF NOT EXISTS public.reservas_regalos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  regalo_id uuid NOT NULL REFERENCES public.regalos(id) ON DELETE RESTRICT,
  invitacion_id uuid NOT NULL REFERENCES public.invitaciones(id) ON DELETE CASCADE,
  creado_en timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT reservas_regalos_regalo_unico UNIQUE (regalo_id)
);

ALTER TABLE public.regalos ADD COLUMN IF NOT EXISTS image_url text;

ALTER TABLE public.reservas_regalos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Administradores pueden consultar reservas de regalos" ON public.reservas_regalos;
CREATE POLICY "Administradores pueden consultar reservas de regalos"
ON public.reservas_regalos FOR SELECT TO authenticated
USING (public.is_admin());

GRANT SELECT ON public.reservas_regalos TO authenticated;

CREATE OR REPLACE FUNCTION public.consultar_catalogo_regalos(p_codigo text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invitacion_id uuid;
  v_result jsonb;
BEGIN
  SELECT id INTO v_invitacion_id
  FROM public.invitaciones
  WHERE codigo = p_codigo;

  IF v_invitacion_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'mensaje', 'La invitacion no es valida.');
  END IF;

  SELECT jsonb_build_object(
    'success', true,
    'regalos', COALESCE(jsonb_agg(
      jsonb_build_object(
        'id', g.id,
        'nombre', g.nombre,
        'descripcion', g.descripcion,
        'categoria', g.categoria,
        'image_url', g.image_url,
        'reservado', (r.id IS NOT NULL),
        'seleccionado_por_mi', (r.invitacion_id = v_invitacion_id)
      ) ORDER BY g.nombre
    ), '[]'::jsonb)
  ) INTO v_result
  FROM public.regalos g
  LEFT JOIN public.reservas_regalos r ON r.regalo_id = g.id;

  RETURN v_result;
END;
$$;

CREATE OR REPLACE FUNCTION public.reservar_regalo(p_codigo text, p_regalo_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invitacion_id uuid;
  v_nombre text;
BEGIN
  SELECT id INTO v_invitacion_id
  FROM public.invitaciones
  WHERE codigo = p_codigo;

  IF v_invitacion_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'mensaje', 'La invitacion no es valida.');
  END IF;

  SELECT nombre INTO v_nombre
  FROM public.regalos
  WHERE id = p_regalo_id;

  IF v_nombre IS NULL THEN
    RETURN jsonb_build_object('success', false, 'mensaje', 'El regalo ya no esta disponible.');
  END IF;

  INSERT INTO public.reservas_regalos (regalo_id, invitacion_id)
  VALUES (p_regalo_id, v_invitacion_id)
  ON CONFLICT (regalo_id) DO NOTHING;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'mensaje', 'Lo sentimos, otra familia acaba de seleccionar este regalo. Actualiza la lista para ver los disponibles.');
  END IF;

  RETURN jsonb_build_object('success', true, 'mensaje', 'El regalo quedo reservado para tu invitacion.', 'regalo', v_nombre);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_resumen_reservas_regalos()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result jsonb;
BEGIN
  IF NOT public.is_admin() THEN
    RETURN jsonb_build_object('success', false, 'mensaje', 'No autorizado.');
  END IF;

  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'regalo_id', r.regalo_id,
      'regalo', g.nombre,
      'invitacion', i.nombre_invitacion,
      'fecha', r.creado_en
    ) ORDER BY g.nombre
  ), '[]'::jsonb)
  INTO v_result
  FROM public.reservas_regalos r
  JOIN public.regalos g ON g.id = r.regalo_id
  JOIN public.invitaciones i ON i.id = r.invitacion_id;

  RETURN jsonb_build_object('success', true, 'reservas', v_result);
END;
$$;

REVOKE ALL ON FUNCTION public.consultar_catalogo_regalos(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.reservar_regalo(text, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_resumen_reservas_regalos() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.consultar_catalogo_regalos(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reservar_regalo(text, uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_resumen_reservas_regalos() TO authenticated;

COMMIT;
