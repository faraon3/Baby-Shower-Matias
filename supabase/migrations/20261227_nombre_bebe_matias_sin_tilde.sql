-- Corrige el nombre del bebé en el campo real de public.evento.
UPDATE public.evento
SET nombre_bebe = 'Matias'
WHERE lower(replace(nombre_bebe, 'í', 'i')) = 'matias';