-- Inventario con cantidades y reservas por unidad para el Baby Shower de Matías.
-- Ejecutar después de 20261226_catalogo_reservas_regalos.sql.

BEGIN;

ALTER TABLE public.regalos
  ADD COLUMN IF NOT EXISTS cantidad_total integer NOT NULL DEFAULT 1;

ALTER TABLE public.regalos
  DROP CONSTRAINT IF EXISTS regalos_cantidad_total_check;

ALTER TABLE public.regalos
  ADD CONSTRAINT regalos_cantidad_total_check CHECK (cantidad_total >= 0);

-- Cantidades copiadas de la hoja "REGALOS BABY SHOWER".
-- Los dos conceptos sin cantidad indicada quedan en 0 hasta que el administrador defina su inventario.
UPDATE public.regalos AS g
SET cantidad_total = v.cantidad
FROM (VALUES
  ('ALMOHADA DE LACTANCIA', 1),
  ('ASPIRADOR NASAL', 1),
  ('BABEROS', 1),
  ('BIBERONES ANTI-REFLUJOS', 3),
  ('CAMBIADOR PORTATIL', 1),
  ('CANGURERA', 1),
  ('FULAR', 1),
  ('GORRITOS', 1),
  ('KIT DE ASEO', 5),
  ('KIT DE PEDICURA BEBE', 1),
  ('LOCION CORPORAL', 3),
  ('MEDIAS', 5),
  ('NIDO DE CONTENCION', 1),
  ('PAÑITOS - CREMA', 5),
  ('PIJAMA FRESCA', 4),
  ('PIJAMA TERMINICA', 4),
  ('SEMANARIO (ROPA)', 1),
  ('TINA PLEGABLE', 1),
  ('TOALLAS', 2),
  ('ACEITES PARA BEBE CREMA ANTIPAÑALITIS', 5),
  ('MONITOR DE BEBE', 1),
  ('TERMOMETRO DIGITAL', 1),
  ('SILLA PARA COMER', 1),
  ('MORDEDORES', 1),
  ('CEPILLOS DE BIBERONES', 1),
  ('COBIJA', 2),
  ('ESTERILIZADOR DE BIBERONES', 1),
  ('ROPA DE 6 EN ADELANTE', 0),
  ('LLUVIA DE SOBRES', 0)
) AS v(nombre, cantidad)
WHERE upper(trim(g.nombre)) = v.nombre;

-- Permitir varias reservas de un mismo producto, pero solo una unidad por invitación/familia.
ALTER TABLE public.reservas_regalos
  DROP CONSTRAINT IF EXISTS reservas_regalos_regalo_unico;

ALTER TABLE public.reservas_regalos
  DROP CONSTRAINT IF EXISTS reservas_regalos_regalo_id_invitacion_id_key;

ALTER TABLE public.reservas_regalos
  ADD CONSTRAINT reservas_regalos_unica_unidad_por_familia UNIQUE (regalo_id, invitacion_id);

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
        'cantidad_total', g.cantidad_total,
        'reservados', COALESCE(r.reservados, 0),
        'disponibles', GREATEST(g.cantidad_total - COALESCE(r.reservados, 0), 0),
        'reservado', COALESCE(r.reservados, 0) >= g.cantidad_total AND g.cantidad_total > 0,
        'seleccionado_por_mi', COALESCE(r.seleccionado_por_mi, false)
      ) ORDER BY g.nombre
    ), '[]'::jsonb)
  ) INTO v_result
  FROM public.regalos g
  LEFT JOIN LATERAL (
    SELECT count(*)::integer AS reservados,
           bool_or(rr.invitacion_id = v_invitacion_id) AS seleccionado_por_mi
    FROM public.reservas_regalos rr
    WHERE rr.regalo_id = g.id
  ) r ON true;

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
  v_cantidad integer;
  v_reservados integer;
BEGIN
  SELECT id INTO v_invitacion_id
  FROM public.invitaciones
  WHERE codigo = p_codigo;

  IF v_invitacion_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'mensaje', 'La invitacion no es valida.');
  END IF;

  -- Bloqueo de la fila del regalo: evita que dos familias reserven simultaneamente la ultima unidad.
  SELECT nombre, cantidad_total INTO v_nombre, v_cantidad
  FROM public.regalos
  WHERE id = p_regalo_id
  FOR UPDATE;

  IF v_nombre IS NULL THEN
    RETURN jsonb_build_object('success', false, 'mensaje', 'El regalo no existe.');
  END IF;

  IF v_cantidad <= 0 THEN
    RETURN jsonb_build_object('success', false, 'mensaje', 'Este regalo todavía no tiene una cantidad disponible configurada.');
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.reservas_regalos
    WHERE regalo_id = p_regalo_id AND invitacion_id = v_invitacion_id
  ) THEN
    RETURN jsonb_build_object('success', false, 'mensaje', 'Tu familia ya seleccionó una unidad de este producto.');
  END IF;

  SELECT count(*)::integer INTO v_reservados
  FROM public.reservas_regalos
  WHERE regalo_id = p_regalo_id;

  IF v_reservados >= v_cantidad THEN
    RETURN jsonb_build_object('success', false, 'mensaje', 'Este regalo se acaba de agotar. Actualiza la lista para ver las cantidades disponibles.');
  END IF;

  INSERT INTO public.reservas_regalos (regalo_id, invitacion_id)
  VALUES (p_regalo_id, v_invitacion_id);

  RETURN jsonb_build_object(
    'success', true,
    'mensaje', 'El regalo quedó reservado para tu invitación.',
    'regalo', v_nombre,
    'disponibles', v_cantidad - v_reservados - 1
  );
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
    ) ORDER BY g.nombre, r.creado_en
  ), '[]'::jsonb)
  INTO v_result
  FROM public.reservas_regalos r
  JOIN public.regalos g ON g.id = r.regalo_id
  JOIN public.invitaciones i ON i.id = r.invitacion_id;

  RETURN jsonb_build_object('success', true, 'reservas', v_result);
END;
$$;

GRANT EXECUTE ON FUNCTION public.consultar_catalogo_regalos(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reservar_regalo(text, uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_resumen_reservas_regalos() TO authenticated;

COMMIT;
