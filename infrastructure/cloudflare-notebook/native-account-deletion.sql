-- NATIVE_AUTH_DB: durable work list, no plaintext credentials or user content.
CREATE TABLE IF NOT EXISTS native_account_deletion_jobs (account_key TEXT PRIMARY KEY NOT NULL CHECK(length(account_key)=64), requested_at INTEGER NOT NULL);
CREATE TRIGGER IF NOT EXISTS notebook_deletion_freeze_native_session BEFORE INSERT ON notebook_sessions WHEN EXISTS(SELECT 1 FROM native_account_deletion_jobs WHERE account_key=NEW.account_key) BEGIN SELECT RAISE(IGNORE); END;
