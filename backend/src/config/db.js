import { JSONFilePreset } from "lowdb/node";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "..", "data");

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const DB_FILE = path.join(dataDir, "db.json");

// Default shape of the database.
// Everything lives in one JSON file - simple, zero-setup, perfect for a
// 6-hour buildathon. Swap this file out for a real MongoDB/Postgres layer
// later without touching the controllers (they only talk to `db.data`).
const defaultData = {
  users: [],
  tasks: [],
  pets: {}, // keyed by userId -> pet state
  activityLogs: [],
  achievements: [],
};

let dbInstance = null;

export async function getDB() {
  if (dbInstance) return dbInstance;

  dbInstance = await JSONFilePreset(DB_FILE, defaultData);

  // Make sure older/partial db.json files still have all top-level keys.
  let changed = false;
  for (const key of Object.keys(defaultData)) {
    if (!(key in dbInstance.data)) {
      dbInstance.data[key] = defaultData[key];
      changed = true;
    }
  }
  if (changed) await dbInstance.write();

  return dbInstance;
}
