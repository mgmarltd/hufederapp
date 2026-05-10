PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS provinces (
  name TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS bars (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  province_name TEXT NOT NULL REFERENCES provinces(name) ON DELETE CASCADE,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS specialty_groups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS specialties (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  group_id INTEGER NOT NULL REFERENCES specialty_groups(id) ON DELETE CASCADE,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  tc_no TEXT,
  baro_ili TEXT,
  baro_adi TEXT,
  baro_sicil_no TEXT,
  hukuk_fakultesi TEXT,
  mezuniyet_yili TEXT,
  status TEXT NOT NULL DEFAULT 'active', -- pending|active|suspended
  role TEXT NOT NULL DEFAULT 'member',   -- member|admin
  preferences_json TEXT NOT NULL DEFAULT '{"theme":"light"}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS user_specialties (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  specialty TEXT NOT NULL,
  PRIMARY KEY (user_id, specialty)
);

CREATE TABLE IF NOT EXISTS membership_applications (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  tc_no TEXT,
  baro_ili TEXT,
  baro_adi TEXT,
  baro_sicil_no TEXT,
  hukuk_fakultesi TEXT,
  mezuniyet_yili TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- pending|approved|rejected
  rejection_reason TEXT,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  reviewed_at TEXT
);

CREATE TABLE IF NOT EXISTS application_specialties (
  application_id TEXT NOT NULL REFERENCES membership_applications(id) ON DELETE CASCADE,
  specialty TEXT NOT NULL,
  PRIMARY KEY (application_id, specialty)
);

CREATE TABLE IF NOT EXISTS feed_items (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  snippet TEXT NOT NULL,
  body TEXT NOT NULL,
  published_at TEXT NOT NULL DEFAULT (datetime('now')),
  author_id TEXT REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  venue TEXT NOT NULL,
  starts_at TEXT NOT NULL,
  ends_at TEXT
);

CREATE TABLE IF NOT EXISTS dues_payments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount REAL NOT NULL,
  paid_at TEXT NOT NULL DEFAULT (datetime('now')),
  method TEXT NOT NULL DEFAULT 'cash',
  note TEXT
);

CREATE INDEX IF NOT EXISTS idx_feed_published ON feed_items(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_events_starts  ON events(starts_at);
CREATE INDEX IF NOT EXISTS idx_dues_user      ON dues_payments(user_id, paid_at DESC);
