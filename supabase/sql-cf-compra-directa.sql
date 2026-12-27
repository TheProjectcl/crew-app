-- Close Friends: modo "compra directa" (se inscribe y compra sin esperar aprobación). Solo agrega una columna.
ALTER TABLE cf_config ADD COLUMN IF NOT EXISTS compra_directa BOOLEAN DEFAULT false;
NOTIFY pgrst, 'reload schema';
