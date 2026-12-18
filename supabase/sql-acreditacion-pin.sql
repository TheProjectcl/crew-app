-- Acreditación sin usuario: el jefe de acreditación entra en guestly.cl/validar con el código del evento + su PIN propio.
-- Solo agrega una columna nueva. No modifica ni borra nada existente.
ALTER TABLE validador_sesiones ADD COLUMN IF NOT EXISTS modo TEXT;   -- "validador" | "acreditacion"
