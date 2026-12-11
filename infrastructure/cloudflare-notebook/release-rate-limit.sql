-- Separate credential database only. No passwords, IP addresses, labels, or notebook records.
CREATE TABLE notebook_release_rate_buckets (
 bucket TEXT NOT NULL CHECK(length(bucket)=64),
 window_start INTEGER NOT NULL,
 expires_at INTEGER NOT NULL,
 count INTEGER NOT NULL CHECK(count>0),
 claim TEXT NOT NULL CHECK(length(claim)=32),
 PRIMARY KEY(bucket,window_start)
);
CREATE INDEX notebook_release_rate_expiry ON notebook_release_rate_buckets(expires_at);
