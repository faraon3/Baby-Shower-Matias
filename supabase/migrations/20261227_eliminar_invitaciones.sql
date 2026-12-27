-- Elimina una invitación completa desde el panel administrador.
-- Incluye sus integrantes, respuestas y reservas de regalos.
CREATE OR REPLACE FUNCTION public.admin_eliminar_invitacion(p_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
  v_nombre text;
  v_integrantes integer;
BEGIN
  IF NOT public.is_admin() THEN
    RETURN jsonb_build_object('success', false, 'message', 'No tienes permisos para eliminar invitaciones.');
  END IF;

  BEGIN
    v_id := p_id::uuid;
  EXCEPTION WHEN invalid_text_representation THEN
    RETURN jsonb_build_object('success', false, 'message', 'El identificador de la invitación no es válido.');
  END;

  SELECT nombre_invitacion INTO v_nombre
  FROM public.invitaciones
  WHERE id = v_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'message', 'La invitación ya no existe.');
  END IF;

  SELECT count(*)::integer INTO v_integrantes
  FROM public.invitados
  WHERE invitacion_id = v_id;

  DELETE FROM public.reservas_regalos WHERE invitacion_id = v_id;
  DELETE FROM public.invitados WHERE invitacion_id = v_id;
  DELETE FROM public.invitaciones WHERE id = v_id;

  RETURN jsonb_build_object(
    'success', true,
    'message', 'Invitación eliminada correctamente.',
    'integrantes_eliminados', v_integrantes
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_eliminar_invitacion(text) TO authenticated;
