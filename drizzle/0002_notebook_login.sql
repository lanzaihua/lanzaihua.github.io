CREATE TABLE notebook_credentials (
    account_key TEXT PRIMARY KEY NOT NULL,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_salt TEXT NOT NULL,
    password_hash TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE notebook_sessions (
    token_hash TEXT PRIMARY KEY NOT NULL,
    account_key TEXT NOT NULL REFERENCES notebook_credentials(account_key) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX idx_notebook_sessions_expires ON notebook_sessions(expires_at);
--> statement-breakpoint
CREATE TABLE notebook_login_limits (
    account_key TEXT PRIMARY KEY NOT NULL,
    window_start INTEGER NOT NULL,
    attempts INTEGER NOT NULL
);
