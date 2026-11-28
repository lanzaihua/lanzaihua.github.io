-- 四科错题本短链接 v1.0
-- 生产迁移请使用 wrangler d1 migrations apply，不要手工 DROP 表。

CREATE TABLE IF NOT EXISTS share_links (
    code TEXT PRIMARY KEY NOT NULL,
    payload TEXT,
    payload_version INTEGER NOT NULL DEFAULT 1,
    payload_bytes INTEGER NOT NULL,
    created_at INTEGER NOT NULL,
    expires_at INTEGER,
    revoked_at INTEGER,
    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'expired', 'revoked')),
    owner_token_hash TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_share_links_status_expires
    ON share_links(status, expires_at);

CREATE INDEX IF NOT EXISTS idx_share_links_created_at
    ON share_links(created_at);

CREATE TABLE IF NOT EXISTS share_rate_limits (
    bucket TEXT NOT NULL,
    window_start INTEGER NOT NULL,
    count INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (bucket, window_start)
);

CREATE INDEX IF NOT EXISTS idx_share_rate_limits_window
    ON share_rate_limits(window_start);
