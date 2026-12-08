-- Migracion desde v2.4 a v2.5 (limites configurables por sesion)
ALTER TABLE sesiones ADD COLUMN max_rondas INTEGER NOT NULL DEFAULT 5;
ALTER TABLE sesiones ADD COLUMN max_minutos INTEGER NOT NULL DEFAULT 60;
ALTER TABLE sesiones ADD COLUMN espera_turno_min INTEGER NOT NULL DEFAULT 10;
