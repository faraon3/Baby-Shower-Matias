-- Atribuye cada selección a un integrante, manteniendo una sola lista compartida por invitación.
BEGIN;

ALTER TABLE public.reservas_regalos
  ADD COLUMN IF NOT EXISTS invitado_id uuid NULL
  REFERENCES public.invitados(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_reservas_regalos_invitado
  ON public.reservas_regalos(invitado_id);

CREATE OR REPLACE FUNCTION public.consultar_catalogo_regalos(p_codigo text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invitacion_id uuid;
  v_result jsonb;
  v_personas jsonb;
BEGIN
  SELECT id INTO v_invitacion_id
  FROM public.invitaciones
  WHERE codigo = p_codigo;

  IF v_invitacion_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'mensaje', 'La invitación no es válida.');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.invitados
    WHERE invitacion_id = v_invitacion_id AND estado IS DISTINCT FROM 'no_asiste'
  ) THEN
    RETURN jsonb_build_object(
      'success', false,
      'mensaje', 'Como ningún integrante de esta invitación asistirá al evento, el acceso a la lista de regalos está deshabilitado. Si deseas enviar un regalo, comunícate con la familia de Matías.'
    );
  END IF;

  SELECT COALESCE(jsonb_agg(jsonb_build_object('id', id, 'nombre', nombre) ORDER BY nombre), '[]'::jsonb)
  INTO v_personas
  FROM public.invitados
  WHERE invitacion_id = v_invitacion_id;

  SELECT jsonb_build_object(
    'success', true,
    'personas', v_personas,
    'regalos', COALESCE(jsonb_agg(
      jsonb_build_object(
        'id', g.id,
        'nombre', g.nombre,
        'descripcion', g.descripcion,
        'categoria', g.categoria,
        'image_url', g.image_url,
        'image_urls', COALESCE(g.image_urls, '{}'::text[]),
        'cantidad_total', g.cantidad_total,
        'reservados', COALESCE(r.reservados, 0),
        'disponibles', CASE
          WHEN upper(trim(g.nombre)) LIKE 'ROPA DE 6% ADELANTE' OR upper(trim(g.nombre)) = 'LLUVIA DE SOBRES' THEN 0
          ELSE GREATEST(g.cantidad_total - COALESCE(r.reservados, 0), 0)
        END,
        'reservado', CASE
          WHEN upper(trim(g.nombre)) LIKE 'ROPA DE 6% ADELANTE' OR upper(trim(g.nombre)) = 'LLUVIA DE SOBRES' THEN false
          ELSE COALESCE(r.reservados, 0) >= g.cantidad_total AND g.cantidad_total > 0
        END,
        'seleccionado_por_mi', COALESCE(r.seleccionado_por_mi, false),
        'seleccionado_por', r.seleccionado_por
      ) ORDER BY g.nombre
    ), '[]'::jsonb)
  ) INTO v_result
  FROM public.regalos g
  LEFT JOIN LATERAL (
    SELECT count(*)::integer AS reservados,
           bool_or(rr.invitacion_id = v_invitacion_id) AS seleccionado_por_mi,
           string_agg(DISTINCT COALESCE(i.nombre, inv.nombre_invitacion, 'Familia'), ', ' ORDER BY COALESCE(i.nombre, inv.nombre_invitacion, 'Familia')) AS seleccionado_por
    FROM public.reservas_regalos rr
    LEFT JOIN public.invitados i ON i.id = rr.invitado_id
    LEFT JOIN public.invitaciones inv ON inv.id = rr.invitacion_id
    WHERE rr.regalo_id = g.id
  ) r ON true;

  RETURN v_result;
END;
$$;

DROP FUNCTION IF EXISTS public.reservar_regalo(text, uuid);

CREATE OR REPLACE FUNCTION public.reservar_regalo(
  p_codigo text,
  p_regalo_id uuid,
  p_invitado_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invitacion_id uuid;
  v_nombre text;
  v_cantidad integer;
  v_reservados integer;
  v_ilimitado boolean;
BEGIN
  SELECT id INTO v_invitacion_id
  FROM public.invitaciones
  WHERE codigo = p_codigo;

  IF v_invitacion_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'mensaje', 'La invitación no es válida.');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.invitados
    WHERE invitacion_id = v_invitacion_id AND estado IS DISTINCT FROM 'no_asiste'
  ) THEN
    RETURN jsonb_build_object('success', false, 'mensaje', 'El acceso a la lista de regalos está deshabilitado porque ningún integrante asistirá al evento.');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.invitados
    WHERE id = p_invitado_id AND invitacion_id = v_invitacion_id
  ) THEN
    RETURN jsonb_build_object('success', false, 'mensaje', 'Selecciona un integrante válido de esta invitación.');
  END IF;

  SELECT nombre, cantidad_total,
         (upper(trim(nombre)) LIKE 'ROPA DE 6% ADELANTE' OR upper(trim(nombre)) = 'LLUVIA DE SOBRES')
  INTO v_nombre, v_cantidad, v_ilimitado
  FROM public.regalos
  WHERE id = p_regalo_id
  FOR UPDATE;

  IF v_nombre IS NULL THEN
    RETURN jsonb_build_object('success', false, 'mensaje', 'El regalo no existe.');
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.reservas_regalos
    WHERE regalo_id = p_regalo_id AND invitacion_id = v_invitacion_id
  ) THEN
    RETURN jsonb_build_object('success', false, 'mensaje', 'Tu familia ya seleccionó este regalo.');
  END IF;

  SELECT count(*)::integer INTO v_reservados
  FROM public.reservas_regalos
  WHERE regalo_id = p_regalo_id;

  IF NOT v_ilimitado AND v_cantidad <= 0 THEN
    RETURN jsonb_build_object('success', false, 'mensaje', 'Este regalo todavía no tiene una cantidad disponible configurada.');
  END IF;

  IF NOT v_ilimitado AND v_reservados >= v_cantidad THEN
    RETURN jsonb_build_object('success', false, 'mensaje', 'Este regalo se acaba de agotar. Actualiza la lista para ver las cantidades disponibles.');
  END IF;

  INSERT INTO public.reservas_regalos (regalo_id, invitacion_id, invitado_id)
  VALUES (p_regalo_id, v_invitacion_id, p_invitado_id);

  RETURN jsonb_build_object(
    'success', true,
    'mensaje', 'El regalo quedó seleccionado para tu invitación.',
    'regalo', v_nombre,
    'disponibles', CASE WHEN v_ilimitado THEN NULL ELSE v_cantidad - v_reservados - 1 END
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.consultar_catalogo_regalos(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reservar_regalo(text, uuid, uuid) TO anon, authenticated;

COMMIT;
