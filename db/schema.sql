-- Mount Zion Assembly — Parish Studio schema.
-- The app creates these tables automatically on first use (ensureSchema in
-- src/lib/content.ts); this file is for reference or manual provisioning.

CREATE TABLE IF NOT EXISTS site_content (
  id smallint PRIMARY KEY CHECK (id = 1),
  content jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS uploads (
  name text PRIMARY KEY,
  content_type text NOT NULL,
  bytes bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Admin credential (scrypt hash set by the admin on first login).
CREATE TABLE IF NOT EXISTS admin_auth (
  id smallint PRIMARY KEY CHECK (id = 1),
  password_hash text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
