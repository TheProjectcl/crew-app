-- Base de Datos: contactos que la productora sube desde un Excel o CSV (Marketing → Base de Datos → Importar base).
-- Solo agrega una tabla nueva. No modifica nada existente.
-- Al importar, Guestly cruza cada fila con las personas que ya existen (RUT, correo, WhatsApp o Instagram) y no duplica.
CREATE TABLE IF NOT EXISTS bd_importados (
  id TEXT PRIMARY KEY,
  productora_id TEXT NOT NULL,
  nombre TEXT, apellido TEXT, rut TEXT, email TEXT, whatsapp TEXT, instagram TEXT,
  fecha_nacimiento DATE,
  genero TEXT,                 -- "m" | "f"
  archivo TEXT,                -- nombre del archivo del que vino
  importado_por TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS bd_importados_productora ON bd_importados (productora_id);
ALTER TABLE bd_importados ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS bd_importados_anon ON bd_importados;
CREATE POLICY bd_importados_anon ON bd_importados FOR ALL TO anon USING (true) WITH CHECK (true);
