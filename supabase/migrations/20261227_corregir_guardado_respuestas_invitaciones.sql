-- Corrige la validación de guardar_respuestas_invitacion.
-- Se busca por código sin limitar el tipo de invitación, para aceptar
-- invitaciones presenciales y virtuales.

CREATE OR REPLACE FUNCTION public.guardar_respuestas_invitacion(
    p_codigo text,
    p_respuestas jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    invitacion_uuid uuid;
    total_respuestas integer;
    total_ids integer;
    total_actualizadas integer;
    todos_confirmados boolean;
BEGIN
    -- Respetar la fecha límite de confirmación (hora de Bogotá).
    IF (now() AT TIME ZONE 'America/Bogota') >=
       TIMESTAMP '2027-01-06 00:00:00' THEN
        RETURN jsonb_build_object(
            'success', false,
            'mensaje', 'El plazo para confirmar asistencia finalizó el 5 de enero de 2027.'
        );
    END IF;

    -- Validar el formato de las respuestas.
    IF p_respuestas IS NULL
       OR jsonb_typeof(p_respuestas) <> 'array'
       OR jsonb_array_length(p_respuestas) = 0 THEN
        RETURN jsonb_build_object(
            'success', false,
            'mensaje', 'No se recibieron respuestas válidas.'
        );
    END IF;

    -- Buscar por código sin restringir el tipo de invitación.
    SELECT id
    INTO invitacion_uuid
    FROM public.invitaciones
    WHERE codigo = p_codigo;

    IF invitacion_uuid IS NULL THEN
        RETURN jsonb_build_object(
            'success', false,
            'mensaje', 'Invitación no válida.'
        );
    END IF;

    SELECT
        count(*),
        count(DISTINCT r.id)
    INTO total_respuestas, total_ids
    FROM jsonb_to_recordset(p_respuestas)
         AS r(id uuid, estado text);

    IF total_respuestas <> total_ids THEN
        RETURN jsonb_build_object(
            'success', false,
            'mensaje', 'Hay personas repetidas en las respuestas.'
        );
    END IF;

    IF EXISTS (
        SELECT 1
        FROM jsonb_to_recordset(p_respuestas)
             AS r(id uuid, estado text)
        WHERE r.estado NOT IN ('pendiente', 'confirmado', 'no_asiste')
    ) THEN
        RETURN jsonb_build_object(
            'success', false,
            'mensaje', 'Se encontró un estado de asistencia no válido.'
        );
    END IF;

    -- Verificar que todas las personas pertenezcan a esta invitación.
    IF EXISTS (
        SELECT 1
        FROM jsonb_to_recordset(p_respuestas)
             AS r(id uuid, estado text)
        WHERE NOT EXISTS (
            SELECT 1
            FROM public.invitados p
            WHERE p.id = r.id
              AND p.invitacion_id = invitacion_uuid
        )
    ) THEN
        RETURN jsonb_build_object(
            'success', false,
            'mensaje', 'Una o más personas no pertenecen a esta invitación.'
        );
    END IF;

    -- Actualizar individualmente cada persona.
    UPDATE public.invitados p
    SET estado = r.estado
    FROM jsonb_to_recordset(p_respuestas)
         AS r(id uuid, estado text)
    WHERE p.id = r.id
      AND p.invitacion_id = invitacion_uuid;

    GET DIAGNOSTICS total_actualizadas = ROW_COUNT;

    -- Actualizar el estado general de la invitación.
    SELECT COALESCE(bool_and(estado = 'confirmado'), false)
    INTO todos_confirmados
    FROM public.invitados
    WHERE invitacion_id = invitacion_uuid;

    UPDATE public.invitaciones
    SET estado = CASE
        WHEN todos_confirmados THEN 'confirmada'
        ELSE 'pendiente'
    END
    WHERE id = invitacion_uuid;

    RETURN jsonb_build_object(
        'success', true,
        'personas_actualizadas', total_actualizadas,
        'mensaje', 'Las respuestas fueron guardadas correctamente.'
    );
END;
$function$;

GRANT EXECUTE ON FUNCTION public.guardar_respuestas_invitacion(text, jsonb)
TO anon, authenticated;
