-- Apply only to the isolated APP DB. Auth credentials live separately.
CREATE TABLE oidc_admissions (
 identity TEXT PRIMARY KEY NOT NULL,
 account TEXT NOT NULL,
 display_label TEXT NOT NULL,
 role TEXT NOT NULL CHECK(role IN ('owner','collaborator'))
);
CREATE TABLE oidc_tickets (
 ticket_hash TEXT PRIMARY KEY NOT NULL,
 identity TEXT NOT NULL,
 account TEXT NOT NULL,
 browser_challenge TEXT NOT NULL,
 expires INTEGER NOT NULL
);
CREATE TABLE oidc_sessions (
 token_hash TEXT PRIMARY KEY NOT NULL,
 identity TEXT NOT NULL,
 account TEXT NOT NULL,
 expires INTEGER NOT NULL
);
CREATE INDEX oidc_ticket_expiry ON oidc_tickets(expires);
CREATE INDEX oidc_session_expiry ON oidc_sessions(expires);
CREATE TABLE notebook_accounts (
 account_key TEXT PRIMARY KEY NOT NULL,
 revision INTEGER NOT NULL CHECK (revision>0),
 write_id TEXT NOT NULL,
 object_key TEXT NOT NULL,
 updated_at TEXT NOT NULL
);
CREATE TABLE notebook_write_receipts (
 account_key TEXT NOT NULL,
 write_id TEXT NOT NULL,
 request_digest TEXT NOT NULL,
 committed_revision INTEGER NOT NULL,
 committed_at TEXT NOT NULL,
 PRIMARY KEY (account_key,write_id)
);
