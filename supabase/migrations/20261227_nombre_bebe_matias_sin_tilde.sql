-- Normaliza el nombre del bebé en el registro del evento.
UPDATE public.evento
SET bebe = 'Matias'
WHERE unaccent(bebe) = 'Matias';