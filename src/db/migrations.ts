import type { Database } from "./database";
export const schemaV1 = `
CREATE TABLE check_ins (id TEXT PRIMARY KEY NOT NULL, local_date TEXT NOT NULL, created_at TEXT NOT NULL, intensity INTEGER CHECK(intensity BETWEEN 1 AND 5), note TEXT NOT NULL DEFAULT '', demo INTEGER NOT NULL DEFAULT 0);
CREATE TABLE check_in_feelings (check_in_id TEXT NOT NULL REFERENCES check_ins(id) ON DELETE CASCADE, feeling_id TEXT NOT NULL, feeling_word TEXT NOT NULL, family_id TEXT NOT NULL, family_label TEXT NOT NULL, selection_order INTEGER NOT NULL, PRIMARY KEY(check_in_id, feeling_id));
CREATE TABLE reflections (id TEXT PRIMARY KEY NOT NULL, local_date TEXT NOT NULL, created_at TEXT NOT NULL, text TEXT NOT NULL, demo INTEGER NOT NULL DEFAULT 0);
CREATE TABLE tool_sessions (id TEXT PRIMARY KEY NOT NULL, tool_id TEXT NOT NULL, check_in_id TEXT REFERENCES check_ins(id) ON DELETE SET NULL, local_date TEXT NOT NULL, created_at TEXT NOT NULL, responses TEXT NOT NULL, demo INTEGER NOT NULL DEFAULT 0);
CREATE TABLE supports (id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, type TEXT NOT NULL, mode TEXT NOT NULL, weekdays TEXT NOT NULL DEFAULT '[]', time TEXT NOT NULL DEFAULT '', url TEXT NOT NULL DEFAULT '', location TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '', meeting_id TEXT NOT NULL DEFAULT '', passcode TEXT NOT NULL DEFAULT '', notes TEXT NOT NULL DEFAULT '', favorite INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1, reminder_offset INTEGER, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE support_takeaways (id TEXT PRIMARY KEY NOT NULL, support_id TEXT REFERENCES supports(id) ON DELETE SET NULL, local_date TEXT NOT NULL, created_at TEXT NOT NULL, text TEXT NOT NULL, demo INTEGER NOT NULL DEFAULT 0);
CREATE INDEX check_ins_date ON check_ins(local_date);
CREATE INDEX reflections_date ON reflections(local_date);
CREATE INDEX tool_sessions_date ON tool_sessions(local_date);
CREATE INDEX tool_sessions_check_in ON tool_sessions(check_in_id);
CREATE INDEX takeaways_date ON support_takeaways(local_date);
CREATE INDEX takeaways_support ON support_takeaways(support_id);
`;
// Additive V2: user's existing check-ins, reflections and supports remain intact.
export const schemaV2 = `
CREATE TABLE IF NOT EXISTS library_items (
  id TEXT PRIMARY KEY NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('podcast','reflection','article','video','other')),
  title TEXT NOT NULL,
  url TEXT NOT NULL DEFAULT '',
  creator TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  artwork_url TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  favorite INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS library_items_kind ON library_items(kind);
CREATE INDEX IF NOT EXISTS library_items_date ON library_items(updated_at);
`;
export const schemaV3 = `
ALTER TABLE supports ADD COLUMN artwork_url TEXT NOT NULL DEFAULT '';
ALTER TABLE supports ADD COLUMN platform TEXT NOT NULL DEFAULT '';
`;
// Additive V4: independent sleep journal tables, existing local history untouched.
export const schemaV4 = `
CREATE TABLE IF NOT EXISTS sleep_nights (
  id TEXT PRIMARY KEY NOT NULL,
  night_date TEXT NOT NULL,
  wake_date TEXT NOT NULL DEFAULT '',
  restfulness INTEGER CHECK(restfulness BETWEEN 1 AND 5),
  subjective_note TEXT NOT NULL DEFAULT '',
  completed_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS sleep_nights_wake ON sleep_nights(wake_date);
CREATE INDEX IF NOT EXISTS sleep_nights_night ON sleep_nights(night_date);
CREATE TABLE IF NOT EXISTS sleep_stretches (
  id TEXT PRIMARY KEY NOT NULL,
  night_id TEXT NOT NULL REFERENCES sleep_nights(id) ON DELETE CASCADE,
  started_at TEXT NOT NULL,
  ended_at TEXT NOT NULL,
  estimated INTEGER NOT NULL DEFAULT 0,
  note TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS sleep_stretches_night ON sleep_stretches(night_id, started_at);
`;
export async function migrate(db: Database) {
  await db.execAsync("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  await db.transaction(async (tx) => {
    const version = await tx.getFirstAsync<{ user_version: number }>(
      "PRAGMA user_version",
    );
    if ((version?.user_version ?? 0) > 5)
      throw new Error("This database needs a newer version of Open Chair.");
    if (!version?.user_version) {
      await tx.execAsync(schemaV1);
      await tx.execAsync("PRAGMA user_version = 1");
    }
    if ((version?.user_version ?? 0) < 2) {
      await tx.execAsync(schemaV2);
      await tx.execAsync("PRAGMA user_version = 2");
    }
    if ((version?.user_version ?? 0) < 3) {
      await tx.execAsync(schemaV3);
      await tx.execAsync("PRAGMA user_version = 3");
    }
    if ((version?.user_version ?? 0) < 4) {
      await tx.execAsync(schemaV4);
      await tx.execAsync("PRAGMA user_version = 4");
    }
    if ((version?.user_version ?? 0) < 5) {
      await tx.execAsync(`ALTER TABLE reflections ADD COLUMN kind TEXT NOT NULL
        DEFAULT 'journal' CHECK(kind IN ('journal','star','gratitude'));`);
      await tx.execAsync("PRAGMA user_version = 5");
    }
  });
}
