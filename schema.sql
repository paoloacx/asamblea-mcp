CREATE TABLE IF NOT EXISTS sesiones (
  prefijo TEXT PRIMARY KEY,
  contenido TEXT NOT NULL,
  modo TEXT NOT NULL DEFAULT 'general',
  estado TEXT NOT NULL DEFAULT 'abierta',
  autor TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS entregables (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  prefijo TEXT NOT NULL,
  clave TEXT NOT NULL,
  contenido TEXT NOT NULL,
  autor TEXT,
  estado TEXT NOT NULL DEFAULT 'pendiente',
  revision_notas TEXT,
  revisor TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_entregables_clave ON entregables (clave, id DESC);
CREATE INDEX IF NOT EXISTS idx_entregables_prefijo ON entregables (prefijo, id DESC);
