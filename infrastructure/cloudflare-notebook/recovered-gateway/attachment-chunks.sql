-- Apply to the isolated learning data D1 only. No auth or public content here.
CREATE TABLE IF NOT EXISTS notebook_attachment_files (
 account_key TEXT NOT NULL CHECK(length(account_key)=64),
 digest TEXT NOT NULL CHECK(length(digest)=64),
 generation TEXT NOT NULL CHECK(length(generation)=36),
 size INTEGER NOT NULL CHECK(size BETWEEN 1 AND 8388608),
 part_count INTEGER NOT NULL CHECK(part_count=(size+262143)/262144),
 completed INTEGER NOT NULL DEFAULT 0 CHECK(completed IN (0,1)),
 expires INTEGER NOT NULL,
 PRIMARY KEY(account_key,digest),
 UNIQUE(account_key,digest,generation)
) STRICT;
CREATE TABLE IF NOT EXISTS notebook_attachment_parts (
 account_key TEXT NOT NULL, digest TEXT NOT NULL, generation TEXT NOT NULL,
 part_no INTEGER NOT NULL CHECK(part_no BETWEEN 0 AND 31),
 checksum TEXT NOT NULL CHECK(length(checksum)=64),
 bytes BLOB NOT NULL CHECK(length(bytes) BETWEEN 1 AND 262144),
 PRIMARY KEY(account_key,digest,generation,part_no),
 FOREIGN KEY (account_key,digest,generation)
 REFERENCES notebook_attachment_files(account_key,digest,generation) ON DELETE CASCADE
) STRICT;
CREATE INDEX IF NOT EXISTS notebook_attachment_pending
 ON notebook_attachment_files(completed,expires);
