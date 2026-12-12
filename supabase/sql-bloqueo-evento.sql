-- Lista de bloqueo: guarda en qué evento se bloqueó a la persona y quién lo hizo (desde el escáner de guardias).
-- Solo agrega columnas nuevas. No modifica ni borra nada existente.
ALTER TABLE lista_bloqueo ADD COLUMN IF NOT EXISTS evento_id TEXT;
ALTER TABLE lista_bloqueo ADD COLUMN IF NOT EXISTS evento_nombre TEXT;
ALTER TABLE lista_bloqueo ADD COLUMN IF NOT EXISTS bloqueado_por TEXT;
