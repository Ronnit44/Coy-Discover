import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { seedDatabase } from "./seed.js";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const { DatabaseSync } = process.getBuiltinModule("node:sqlite");

export function createDatabase(filename = process.env.DATABASE_PATH) {
  const resolvedFilename = filename || path.resolve(currentDirectory, "../../data/coy-discover.sqlite");
  if (resolvedFilename !== ":memory:") {
    fs.mkdirSync(path.dirname(path.resolve(resolvedFilename)), { recursive: true });
  }

  const db = new DatabaseSync(resolvedFilename);
  db.exec("PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;");
  db.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      age INTEGER NOT NULL CHECK (age >= 18),
      photo TEXT NOT NULL,
      bio TEXT NOT NULL,
      city TEXT NOT NULL,
      interests TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS incoming_likes (
      profile_id INTEGER PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS swipes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      profile_id INTEGER NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
      action TEXT NOT NULL CHECK (action IN ('like', 'pass')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS matches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      profile_id INTEGER NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  db.transaction = (operation) => (...args) => {
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = operation(...args);
      db.exec("COMMIT");
      return result;
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  };
  seedDatabase(db);
  return db;
}

export function closeDatabase(db) {
  if (db?.isOpen) {
    db.close();
  }
}
