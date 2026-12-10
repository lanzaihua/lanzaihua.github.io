-- Only in the isolated learning APP D1; not a substitute for production R2.
CREATE TABLE notebook_pilot_snapshots (
 object_key TEXT PRIMARY KEY NOT NULL,
 content TEXT NOT NULL CHECK(length(CAST(content AS BLOB)) BETWEEN 1 AND 524288)
) STRICT;
