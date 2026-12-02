-- PROPUESTA de ajustes a la tabla horario (Integrante 3).
-- NO está aplicada. Hay que acordarla con el equipo antes de correrla en Supabase.
-- Todas las sentencias son seguras de repetir.
-- (Si ya hay franjas con dia fuera de 1 a 7, o con inicio mayor o igual al fin, hay que corregirlas antes.)

-- 1) El dia va de 1 (lunes) a 7 (domingo), igual que usa el módulo de turnos.
ALTER TABLE horario DROP CONSTRAINT IF EXISTS horario_dia_valido;
ALTER TABLE horario ADD CONSTRAINT horario_dia_valido CHECK (dia BETWEEN 1 AND 7);

-- 2) La hora de inicio tiene que ser anterior a la de fin.
ALTER TABLE horario DROP CONSTRAINT IF EXISTS horario_inicio_antes_de_fin;
ALTER TABLE horario ADD CONSTRAINT horario_inicio_antes_de_fin CHECK (horario_inicio < horario_fin);