-- Isolated APP DB prototype only. Keep at most one predecessor pointer.
ALTER TABLE notebook_accounts ADD COLUMN previous_revision INTEGER;
ALTER TABLE notebook_accounts ADD COLUMN previous_object_key TEXT;
