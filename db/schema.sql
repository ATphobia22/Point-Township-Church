PRAGMA foreign_keys = ON;

CREATE TABLE metadata (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL
);

CREATE TABLE site_settings (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL
);

CREATE TABLE events (
  event_id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  event_date TEXT NOT NULL,
  start_time TEXT NOT NULL DEFAULT '',
  end_time TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  source_url TEXT NOT NULL DEFAULT '',
  verified_by_church INTEGER NOT NULL CHECK (verified_by_church IN (0,1))
);

CREATE TABLE sermons (
  sermon_id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  speaker TEXT NOT NULL DEFAULT '',
  sermon_date TEXT NOT NULL DEFAULT '',
  scripture TEXT NOT NULL DEFAULT '',
  media_url TEXT NOT NULL,
  platform TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  approved INTEGER NOT NULL CHECK (approved = 1)
);

CREATE TABLE facebook_media (
  media_id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  published_at TEXT NOT NULL DEFAULT '',
  video_url TEXT NOT NULL UNIQUE,
  media_type TEXT NOT NULL CHECK (media_type IN ('live_replay','video','reel')),
  metadata_verified INTEGER NOT NULL DEFAULT 0 CHECK (metadata_verified IN (0,1)),
  verified_by_church INTEGER NOT NULL CHECK (verified_by_church = 1),
  approved INTEGER NOT NULL CHECK (approved = 1),
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE testimonies (
  testimony_id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  display_name TEXT NOT NULL DEFAULT 'Church family',
  body TEXT NOT NULL,
  scripture TEXT NOT NULL DEFAULT '',
  published_at TEXT NOT NULL DEFAULT '',
  consent_publication INTEGER NOT NULL CHECK (consent_publication = 1),
  approved INTEGER NOT NULL CHECK (approved = 1),
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE resource_links (
  resource_id TEXT PRIMARY KEY NOT NULL,
  label TEXT NOT NULL,
  url TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE VIEW public_testimonies AS
SELECT testimony_id, title, display_name, body, scripture, published_at, sort_order
FROM testimonies
WHERE approved = 1 AND consent_publication = 1
ORDER BY sort_order ASC, published_at DESC;

CREATE VIEW public_facebook_media AS
SELECT media_id, title, description, published_at, video_url, media_type, metadata_verified, sort_order
FROM facebook_media
WHERE approved = 1 AND verified_by_church = 1
ORDER BY sort_order ASC, published_at DESC;

CREATE INDEX idx_events_date ON events(event_date);
CREATE INDEX idx_sermons_date ON sermons(sermon_date);
CREATE INDEX idx_facebook_media_date ON facebook_media(published_at);
CREATE INDEX idx_testimonies_date ON testimonies(published_at);
