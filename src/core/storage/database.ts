import { PGlite } from "@electric-sql/pglite";
import { vector } from "@electric-sql/pglite/vector";
import { INIT_SQL, RESUME_DB_ID, SCHEMA_VERSION } from "./schema";

let dbInstance: PGlite | null = null;
let initPromise: Promise<PGlite> | null = null;

export async function getDatabase(): Promise<PGlite> {
  if (dbInstance) return dbInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const db = new PGlite(RESUME_DB_ID, {
      extensions: { vector },
    });
    await db.waitReady;
    await db.exec(INIT_SQL);

    const migrated = await db.query<{ version: number }>(
      "SELECT version FROM schema_migrations WHERE version = $1",
      [SCHEMA_VERSION],
    );
    if (migrated.rows.length === 0) {
      await db.query(
        "INSERT INTO schema_migrations (version) VALUES ($1) ON CONFLICT DO NOTHING",
        [SCHEMA_VERSION],
      );
    }

    dbInstance = db;
    return db;
  })();

  return initPromise;
}

export async function resetDatabase(): Promise<void> {
  if (dbInstance) {
    await dbInstance.close();
    dbInstance = null;
    initPromise = null;
  }
  indexedDB.deleteDatabase("/vault-resume-db");
}
