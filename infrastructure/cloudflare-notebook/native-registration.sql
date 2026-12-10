-- Isolated NATIVE_AUTH_DB only. No default inventory or invite data.
CREATE TABLE native_registration_control (
 id INTEGER PRIMARY KEY CHECK(id=1),
 reservation_inventory_complete INTEGER NOT NULL CHECK(reservation_inventory_complete IN (0,1))
);
CREATE TABLE native_registration_reserved (
 username TEXT COLLATE NOCASE PRIMARY KEY NOT NULL
);
CREATE TABLE native_registration_grants (
 token_hash TEXT PRIMARY KEY NOT NULL CHECK(length(token_hash)=64),
 username TEXT COLLATE NOCASE NOT NULL UNIQUE,
 verified_subject TEXT NOT NULL UNIQUE CHECK(length(verified_subject)=64),
 expires_at INTEGER NOT NULL
);
