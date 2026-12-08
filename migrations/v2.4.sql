-- Migracion desde v2.3 a v2.4 (ejecutar solo si ya tenias tablas creadas con la version anterior)
ALTER TABLE sesiones ADD COLUMN modo TEXT NOT NULL DEFAULT 'general';
ALTER TABLE sesiones ADD COLUMN estado TEXT NOT NULL DEFAULT 'abierta';
ALTER TABLE sesiones ADD COLUMN created_at TEXT NOT NULL DEFAULT '';
UPDATE sesiones SET created_at = COALESCE(updated_at, datetime('now')) WHERE created_at = '';

ALTER TABLE entregables ADD COLUMN prefijo TEXT NOT NULL DEFAULT '';
UPDATE entregables
SET prefijo = substr(clave, 1, instr(clave, '-') - 1)
WHERE prefijo = '' AND instr(clave, '-') > 1;

CREATE INDEX IF NOT EXISTS idx_entregables_prefijo ON entregables (prefijo, id DESC);
