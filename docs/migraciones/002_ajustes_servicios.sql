-- PROPUESTA de ajustes a la tabla servicio (Integrante 3).
-- NO está aplicada. Hay que acordarla con el equipo antes de correrla en Supabase.
-- Todas las sentencias son seguras de repetir.
-- (Si ya hay servicios con precio o duracion en 0 o negativos, hay que corregirlos antes del paso 3.)

-- 1) La descripcion pasa de VARCHAR(45) a VARCHAR(255): los textos del diseño son más largos.
--    Después de correrla, subir DESCRIPCION_MAX a 255 en backend/src/modules/servicios/dto/servicios.dto.ts.
ALTER TABLE servicio ALTER COLUMN descripcion TYPE VARCHAR(255);

-- 2) activo: los servicios sin dato pasan a activos y los nuevos nacen activos.
UPDATE servicio SET activo = true WHERE activo IS NULL;
ALTER TABLE servicio ALTER COLUMN activo SET DEFAULT true;

-- 3) La base también rechaza precio y duracion en 0 o negativos.
ALTER TABLE servicio DROP CONSTRAINT IF EXISTS servicio_precio_positivo;
ALTER TABLE servicio ADD CONSTRAINT servicio_precio_positivo CHECK (precio > 0);

ALTER TABLE servicio DROP CONSTRAINT IF EXISTS servicio_duracion_positiva;
ALTER TABLE servicio ADD CONSTRAINT servicio_duracion_positiva CHECK (duracion > 0);