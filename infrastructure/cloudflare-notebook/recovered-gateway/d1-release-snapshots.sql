-- Additive only. Apply to the isolated app database first, never to auth, vault or shortlink storage.
CREATE TABLE notebook_release_snapshot_objects (
 object_key TEXT PRIMARY KEY NOT NULL,
 bytes INTEGER NOT NULL CHECK(bytes BETWEEN 1 AND 6291456),
 part_count INTEGER NOT NULL CHECK(part_count BETWEEN 1 AND 12),
 digest TEXT NOT NULL CHECK(length(digest)=64)
);
CREATE TABLE notebook_release_snapshot_parts (
 object_key TEXT NOT NULL REFERENCES notebook_release_snapshot_objects(object_key) ON DELETE CASCADE,
 part_no INTEGER NOT NULL CHECK(part_no BETWEEN 0 AND 11),
 base64 TEXT NOT NULL CHECK(length(base64) BETWEEN 4 AND 699052),
 PRIMARY KEY(object_key,part_no)
);
