-- Cumpleaños: postulación e inscripción de extranjeros (pasaporte o documento de su país), aprobados por la productora.
-- Solo agrega columnas nuevas. No modifica ni borra nada existente.
ALTER TABLE bday_cumpleaneros ADD COLUMN IF NOT EXISTS extranjero BOOLEAN DEFAULT false;
ALTER TABLE bday_cumpleaneros ADD COLUMN IF NOT EXISTS documento TEXT;
ALTER TABLE bday_cumpleaneros ADD COLUMN IF NOT EXISTS pais TEXT;
ALTER TABLE bday_invitados ADD COLUMN IF NOT EXISTS extranjero BOOLEAN DEFAULT false;
ALTER TABLE bday_invitados ADD COLUMN IF NOT EXISTS documento TEXT;
ALTER TABLE bday_invitados ADD COLUMN IF NOT EXISTS pais TEXT;
NOTIFY pgrst, 'reload schema';
