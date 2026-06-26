import { getDatabase } from "./database";
import type { AISettings } from "./types";
import { DEFAULT_AI_SETTINGS } from "./types";

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const db = await getDatabase();
  const result = await db.query<{ value: unknown }>(
    "SELECT value FROM app_settings WHERE key = $1",
    [key],
  );
  if (result.rows.length === 0) return fallback;
  const raw = result.rows[0].value;
  return (typeof raw === "string" ? JSON.parse(raw) : raw) as T;
}

export async function setSetting<T>(key: string, value: T): Promise<void> {
  const db = await getDatabase();
  await db.query(
    `INSERT INTO app_settings (key, value, updated_at)
     VALUES ($1, $2, NOW())
     ON CONFLICT (key) DO UPDATE SET value = $2, updated_at = NOW()`,
    [key, JSON.stringify(value)],
  );
}

export async function getAISettings(): Promise<AISettings> {
  return getSetting<AISettings>("ai", DEFAULT_AI_SETTINGS);
}

export async function saveAISettings(settings: AISettings): Promise<void> {
  await setSetting("ai", settings);
}
