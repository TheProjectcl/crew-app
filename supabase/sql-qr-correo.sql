-- Envío de QR por correo: se activa o desactiva por evento para Close Friends, Cumpleaños y Lista de Amigos.
-- Solo agrega columnas nuevas. No modifica ni borra nada existente.
ALTER TABLE eventos ADD COLUMN IF NOT EXISTS qr_correo JSONB;           -- {"cf":true,"bday":true,"amigos":false}
ALTER TABLE amigos_inscritos ADD COLUMN IF NOT EXISTS qr_tokens JSONB;  -- QR de la Lista de Amigos (cuando se activa)
