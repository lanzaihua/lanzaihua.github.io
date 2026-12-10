-- New isolated NATIVE_AUTH_DB only; neither the old D1 records nor old verifiers are imported.
CREATE TABLE notebook_credentials (
  account_key TEXT PRIMARY KEY NOT NULL,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  source_subject TEXT NOT NULL UNIQUE,
  consent_jti TEXT NOT NULL UNIQUE,
  credential_version TEXT NOT NULL,
  enrolled_at INTEGER NOT NULL
);
CREATE TABLE notebook_sessions (
  token_hash TEXT PRIMARY KEY,
  account_key TEXT NOT NULL REFERENCES notebook_credentials(account_key) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE INDEX notebook_native_sessions_expiry ON notebook_sessions(expires_at);
