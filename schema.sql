CREATE TABLE IF NOT EXISTS sesiones (
  prefijo TEXT PRIMARY KEY,
  contenido TEXT NOT NULL,
  autor TEXT,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS entregables (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clave TEXT NOT NULL,
  contenido TEXT NOT NULL,
  autor TEXT,
  estado TEXT NOT NULL DEFAULT 'pendiente',
  revision_notas TEXT,
  revisor TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_entregables_clave ON entregables (clave, id DESC);
