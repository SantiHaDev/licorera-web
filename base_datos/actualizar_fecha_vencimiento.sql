-- Ejecutar una sola vez en la base de datos licorera existente.
-- Permite registrar productos que no requieren fecha de vencimiento.
ALTER TABLE productos ALTER COLUMN fecha_vencimiento DROP NOT NULL;
