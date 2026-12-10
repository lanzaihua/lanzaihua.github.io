-- App D1 only. Never store cookie values here.
CREATE TABLE native_session_lineage (
 kind TEXT NOT NULL CHECK(kind IN ('ticket','session')),
 token_hash TEXT NOT NULL,
 native_hash TEXT NOT NULL,
 expires INTEGER NOT NULL,
 PRIMARY KEY(kind,token_hash)
);
CREATE INDEX native_session_lineage_expiry ON native_session_lineage(expires);
