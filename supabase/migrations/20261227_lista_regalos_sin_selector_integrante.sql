-- La lista se comparte por invitación. No se solicita identificar al integrante.
-- Cada invitación puede reservar varios regalos distintos; el inventario es global.
BEGIN;

DROP FUNCTION IF EXISTS public.reservar_regalo(text, uuid, uuid);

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
    WHERE invitacion_id = v_invitacion_id
      AND estado IS DISTINCT FROM 'no_asiste'
  ) THEN
    RETURN jsonb_build_object(
      'success', false,
      'mensaje', 'El acceso a la lista de regalos está deshabilitado porque ningún integrante de esta invitación asistirá al evento.'
    );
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
    RETURN jsonb_build_object('success', false, 'mensaje', 'Esta invitación ya seleccionó este regalo.');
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

  INSERT INTO public.reservas_regalos (regalo_id, invitacion_id)
  VALUES (p_regalo_id, v_invitacion_id);

  RETURN jsonb_build_object(
    'success', true,
    'mensaje', 'El regalo quedó seleccionado para esta invitación.',
    'regalo', v_nombre,
    'disponibles', CASE WHEN v_ilimitado THEN NULL ELSE v_cantidad - v_reservados - 1 END
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.reservar_regalo(text, uuid) TO anon, authenticated;

COMMIT;
