CREATE TABLE app_password_flows (
  state_hash TEXT NOT NULL PRIMARY KEY,
  browser_challenge TEXT NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX app_password_flows_expiry ON app_password_flows(expires);
