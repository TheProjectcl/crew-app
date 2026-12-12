-- Lista de Amigos: inscripción de extranjeros (pasaporte o documento de su país) con aprobación de la productora.
-- Solo agrega columnas nuevas. No modifica ni borra nada existente (los inscritos actuales quedan como aprobados).
ALTER TABLE amigos_inscritos ADD COLUMN IF NOT EXISTS extranjero BOOLEAN DEFAULT false;
ALTER TABLE amigos_inscritos ADD COLUMN IF NOT EXISTS documento TEXT;   -- pasaporte o documento de identidad extranjero
ALTER TABLE amigos_inscritos ADD COLUMN IF NOT EXISTS pais TEXT;
ALTER TABLE amigos_inscritos ADD COLUMN IF NOT EXISTS estado TEXT;      -- vacío o "aprobado" = en la lista · "pendiente" · "rechazado"
