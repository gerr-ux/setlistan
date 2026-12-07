-- Skema SETLISTLOKAL (PostgreSQL / Neon)

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  nama          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          VARCHAR(10) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performers (
  id             SERIAL PRIMARY KEY,
  nama_penampil  VARCHAR(150) NOT NULL,
  genre          VARCHAR(80),
  kota_asal      VARCHAR(80),
  bio_singkat    TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gigs (
  id               SERIAL PRIMARY KEY,
  performer_id     INTEGER NOT NULL REFERENCES performers(id) ON DELETE CASCADE,
  nama_event       VARCHAR(200) NOT NULL,
  tanggal_manggung DATE NOT NULL,
  lokasi_venue     VARCHAR(200) NOT NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS setlists (
  id           SERIAL PRIMARY KEY,
  gig_id       INTEGER NOT NULL REFERENCES gigs(id) ON DELETE CASCADE,
  urutan_lagu  INTEGER NOT NULL,
  judul_lagu   VARCHAR(200) NOT NULL,
  catatan_lagu TEXT
);

CREATE INDEX IF NOT EXISTS idx_gigs_performer_tanggal ON gigs (performer_id, tanggal_manggung DESC);
CREATE INDEX IF NOT EXISTS idx_setlists_gig_urutan ON setlists (gig_id, urutan_lagu);
CREATE INDEX IF NOT EXISTS idx_performers_nama ON performers (nama_penampil);
