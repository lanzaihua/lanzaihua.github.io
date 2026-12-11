-- Incremental migration for NATIVE_AUTH_DB after native-registration.sql.
-- NULL means provenance or external legacy cleanup must still be established.
ALTER TABLE native_registration_reserved ADD COLUMN release_owner TEXT CHECK(release_owner IS NULL OR length(release_owner)=64);
INSERT OR IGNORE INTO native_registration_reserved(username) SELECT username FROM notebook_credentials;
CREATE TRIGGER IF NOT EXISTS native_reserve_used_username_insert AFTER INSERT ON notebook_credentials BEGIN INSERT OR IGNORE INTO native_registration_reserved(username,release_owner) VALUES(NEW.username,CASE WHEN length(NEW.source_subject)=71 AND substr(NEW.source_subject,1,7)='native:' THEN NEW.account_key ELSE NULL END); END;
CREATE TRIGGER IF NOT EXISTS native_reserve_used_username_update AFTER UPDATE OF username ON notebook_credentials WHEN NEW.username <> OLD.username COLLATE NOCASE BEGIN INSERT OR IGNORE INTO native_registration_reserved(username) VALUES(OLD.username); UPDATE native_registration_reserved SET release_owner=NULL WHERE username=OLD.username AND release_owner=OLD.account_key; INSERT OR IGNORE INTO native_registration_reserved(username) VALUES(NEW.username); END;
-- Known legacy or unproven provenance is not releasable from the application.
-- A future separately reviewed migration can promote only attested cleared names.
CREATE TRIGGER IF NOT EXISTS native_hold_legacy_username_delete BEFORE DELETE ON native_registration_reserved WHEN OLD.release_owner IS NULL BEGIN SELECT RAISE(ABORT,'legacy username hold'); END;
CREATE TRIGGER IF NOT EXISTS native_hold_legacy_username_update BEFORE UPDATE ON native_registration_reserved WHEN OLD.release_owner IS NULL AND (NEW.release_owner IS NOT NULL OR NEW.username<>OLD.username COLLATE BINARY) BEGIN SELECT RAISE(ABORT,'legacy username hold'); END;
