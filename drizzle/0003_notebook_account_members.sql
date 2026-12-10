CREATE TABLE notebook_account_members (
  identity_key TEXT NOT NULL,
  account_key TEXT NOT NULL REFERENCES notebook_credentials(account_key) ON DELETE CASCADE,
  PRIMARY KEY (identity_key, account_key)
);
--> statement-breakpoint
CREATE TABLE notebook_account_sessions (
  token_hash TEXT PRIMARY KEY NOT NULL,
  identity_key TEXT NOT NULL,
  account_key TEXT NOT NULL REFERENCES notebook_credentials(account_key) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX idx_notebook_account_sessions_expiry ON notebook_account_sessions (expires_at);
--> statement-breakpoint
CREATE INDEX idx_notebook_account_sessions_account ON notebook_account_sessions (account_key);
