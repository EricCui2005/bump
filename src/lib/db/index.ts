import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import path from "node:path";
import * as schema from "./schema";

const DB_PATH = process.env.BUMP_DB_PATH ?? path.join(process.cwd(), "bump.db");

const globalForDb = globalThis as unknown as {
  __bumpSqlite?: Database.Database;
};

const sqlite = globalForDb.__bumpSqlite ?? new Database(DB_PATH);
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");
globalForDb.__bumpSqlite = sqlite;

sqlite.exec(`
  CREATE TABLE IF NOT EXISTS people (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    channel TEXT NOT NULL,
    title TEXT,
    organization TEXT,
    note TEXT,
    cadence_days INTEGER NOT NULL,
    include_weekends INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS followups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    person_id INTEGER NOT NULL REFERENCES people(id) ON DELETE CASCADE,
    followed_up_at INTEGER NOT NULL,
    note TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_followups_person ON followups(person_id, followed_up_at DESC);
`);

// Add-column migrations for pre-existing DBs (safe: nullable text columns).
const existingCols = new Set(
  (sqlite.prepare("PRAGMA table_info(people)").all() as { name: string }[]).map((r) => r.name),
);
for (const [col, ddl] of [
  ["title", "ALTER TABLE people ADD COLUMN title TEXT"],
  ["organization", "ALTER TABLE people ADD COLUMN organization TEXT"],
  ["include_weekends", "ALTER TABLE people ADD COLUMN include_weekends INTEGER NOT NULL DEFAULT 0"],
] as const) {
  if (!existingCols.has(col)) sqlite.exec(ddl);
}

export const db = drizzle(sqlite, { schema });
export { schema };
