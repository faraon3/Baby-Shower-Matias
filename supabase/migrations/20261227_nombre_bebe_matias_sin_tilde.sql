-- Normaliza el nombre del bebé en el registro del evento sin depender de extensiones.
UPDATE public.evento
SET bebe = 'Matias'
WHERE lower(replace(bebe, 'í', 'i')) = 'matias';