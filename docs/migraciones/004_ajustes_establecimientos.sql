-- PROPUESTA de ajustes a la tabla peluqueria (Integrante 2).
-- NO está aplicada. Hay que acordarla con el equipo antes de correrla en Supabase.
-- Todas las sentencias son seguras de repetir.

-- 1) activo: permite activar/desactivar un establecimiento sin borrarlo.
--    Los que ya existen quedan activos y los nuevos nacen activos.
ALTER TABLE peluqueria ADD COLUMN IF NOT EXISTS activo BOOLEAN;
UPDATE peluqueria SET activo = true WHERE activo IS NULL;
ALTER TABLE peluqueria ALTER COLUMN activo SET DEFAULT true;
ALTER TABLE peluqueria ALTER COLUMN activo SET NOT NULL;

-- 2) descripcion, telefono y direccion pasan de VARCHAR(45) a VARCHAR(255):
--    45 caracteres no alcanzan para una dirección o una descripción real.
--    Después de correrla, los límites del DTO de establecimientos ya están en 255.
ALTER TABLE peluqueria ALTER COLUMN descripcion TYPE VARCHAR(255);
ALTER TABLE peluqueria ALTER COLUMN telefono TYPE VARCHAR(255);
ALTER TABLE peluqueria ALTER COLUMN direccion TYPE VARCHAR(255);

-- 3) Un profesional, un establecimiento: la base garantiza que un usuario
--    no tenga dos peluquerías (en el MVP cada profesional tiene una).
--    Si ya hubiera usuarios con más de una peluquería, hay que corregirlo antes de correrla.
CREATE UNIQUE INDEX IF NOT EXISTS ux_peluqueria_usuario ON peluqueria (usuario_id);