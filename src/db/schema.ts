export const CREATE_DECKS = `
CREATE TABLE IF NOT EXISTS decks (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT    NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);`;

export const CREATE_CARDS = `
CREATE TABLE IF NOT EXISTS cards (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  deck_id       INTEGER NOT NULL REFERENCES decks(id) ON DELETE CASCADE,
  type          TEXT    NOT NULL CHECK(type IN ('qa', 'fitb')),
  front         TEXT    NOT NULL,
  back          TEXT    NOT NULL,
  ease_factor   REAL    NOT NULL DEFAULT 2.5,
  interval      INTEGER NOT NULL DEFAULT 0,
  repetitions   INTEGER NOT NULL DEFAULT 0,
  next_review   INTEGER NOT NULL DEFAULT 0,
  created_at    INTEGER NOT NULL DEFAULT (unixepoch())
);`;

export const CREATE_CARDS_INDEX = `
CREATE INDEX IF NOT EXISTS idx_cards_review ON cards(deck_id, next_review);`;

export const CREATE_SESSIONS = `
CREATE TABLE IF NOT EXISTS study_sessions (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  deck_id      INTEGER NOT NULL REFERENCES decks(id) ON DELETE CASCADE,
  started_at   INTEGER NOT NULL DEFAULT (unixepoch()),
  ended_at     INTEGER,
  cards_seen   INTEGER NOT NULL DEFAULT 0,
  cards_passed INTEGER NOT NULL DEFAULT 0
);`;
