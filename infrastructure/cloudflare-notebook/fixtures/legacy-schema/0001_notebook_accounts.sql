CREATE TABLE notebook_accounts (
    account_key TEXT PRIMARY KEY NOT NULL,
    revision INTEGER NOT NULL CHECK (revision > 0),
    write_id TEXT NOT NULL,
    object_key TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    summary TEXT NOT NULL
);
