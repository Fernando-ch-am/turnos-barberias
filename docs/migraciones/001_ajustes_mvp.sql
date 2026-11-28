-- Ajustes a la base de datos para turnos y reseñas (Integrante 1).
-- APLICADA en Supabase el 2026-11-28 (puntos 1 y 3). El punto 2 NO se aplicó.
-- Todas las sentencias son seguras de repetir (IF NOT EXISTS / IF EXISTS).

-- 1) Una sola reseña por turno, garantizado por la base.
--    El service ya lo controla, pero dos pedidos simultáneos podrían colarse; con UNIQUE no.
--    (Verificado: no había reseñas duplicadas al aplicarlo.)
CREATE UNIQUE INDEX IF NOT EXISTS ux_resena_turno ON resena (turno_id);

-- 2) NO APLICADO: se mantiene el límite de 45 caracteres.
--    El comentario de la reseña es VARCHAR(45). El MVP respeta ese límite
--    (COMENTARIO_MAX = 45 en el DTO y en el frontend). Si el equipo prefiere más espacio:
--    ALTER TABLE resena ALTER COLUMN comentario TYPE VARCHAR(255);
--    ...y subir COMENTARIO_MAX en backend/src/modules/resenas/dto/resenas.dto.ts
--    y en frontend/src/features/resenas/resenas.types.ts.

-- 3) Acelera la búsqueda de turnos de un día en una peluquería (disponibilidad y agenda).
CREATE INDEX IF NOT EXISTS ix_turno_peluqueria_fecha ON turno (peluqueria_id, fecha);
