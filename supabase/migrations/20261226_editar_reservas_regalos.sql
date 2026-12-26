-- Permitir que cada familia corrija sus selecciones de regalos.
-- Ejecutar una sola vez en Supabase SQL Editor.

CREATE OR REPLACE FUNCTION public.cancelar_reserva_regalo(p_codigo text, p_regalo_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invitacion_id uuid;
  v_nombre text;
BEGIN
  SELECT id INTO v_invitacion_id FROM public.invitaciones WHERE codigo = p_codigo;
  IF v_invitacion_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'mensaje', 'La invitación no es válida.');
  END IF;
  SELECT nombre INTO v_nombre FROM public.regalos WHERE id = p_regalo_id;
  IF v_nombre IS NULL THEN
    RETURN jsonb_build_object('success', false, 'mensaje', 'El regalo no existe.');
  END IF;
  DELETE FROM public.reservas_regalos WHERE regalo_id = p_regalo_id AND invitacion_id = v_invitacion_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'mensaje', 'Tu familia no tiene una reserva de este regalo.');
  END IF;
  RETURN jsonb_build_object('success', true, 'mensaje', 'La reserva fue retirada y la unidad vuelve a estar disponible.', 'regalo', v_nombre);
END;
$$;
REVOKE ALL ON FUNCTION public.cancelar_reserva_regalo(text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cancelar_reserva_regalo(text, uuid) TO anon, authenticated;
