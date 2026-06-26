import { getDatabase } from "./database";
import type { ResumeContent, ResumeRecord } from "./types";
import { DEFAULT_RESUME_CONTENT } from "./types";
import { generateId } from "@/lib/utils";

function rowToResume(row: Record<string, unknown>): ResumeRecord {
  return {
    id: row.id as string,
    title: row.title as string,
    industry: row.industry as string,
    template_id: row.template_id as string,
    content:
      typeof row.content === "string"
        ? JSON.parse(row.content)
        : (row.content as ResumeContent),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export async function listResumes(): Promise<ResumeRecord[]> {
  const db = await getDatabase();
  const result = await db.query(
    "SELECT * FROM resumes ORDER BY updated_at DESC",
  );
  return result.rows.map((row) => rowToResume(row as Record<string, unknown>));
}

export async function getResume(id: string): Promise<ResumeRecord | null> {
  const db = await getDatabase();
  const result = await db.query("SELECT * FROM resumes WHERE id = $1", [id]);
  if (result.rows.length === 0) return null;
  return rowToResume(result.rows[0] as Record<string, unknown>);
}

export async function createResume(
  partial?: Partial<Pick<ResumeRecord, "title" | "industry" | "template_id" | "content">>,
): Promise<ResumeRecord> {
  const db = await getDatabase();
  const id = generateId();
  const title = partial?.title ?? "未命名简历";
  const industry = partial?.industry ?? "tech";
  const template_id = partial?.template_id ?? "classic";
  const content = partial?.content ?? { ...DEFAULT_RESUME_CONTENT };

  await db.query(
    `INSERT INTO resumes (id, title, industry, template_id, content)
     VALUES ($1, $2, $3, $4, $5)`,
    [id, title, industry, template_id, JSON.stringify(content)],
  );

  const created = await getResume(id);
  if (!created) throw new Error("Failed to create resume");
  return created;
}

export async function updateResume(
  id: string,
  patch: Partial<Pick<ResumeRecord, "title" | "industry" | "template_id" | "content">>,
): Promise<ResumeRecord> {
  const db = await getDatabase();
  const existing = await getResume(id);
  if (!existing) throw new Error("Resume not found");

  const title = patch.title ?? existing.title;
  const industry = patch.industry ?? existing.industry;
  const template_id = patch.template_id ?? existing.template_id;
  const content = patch.content ?? existing.content;

  await db.query(
    `UPDATE resumes
     SET title = $2, industry = $3, template_id = $4, content = $5, updated_at = NOW()
     WHERE id = $1`,
    [id, title, industry, template_id, JSON.stringify(content)],
  );

  const updated = await getResume(id);
  if (!updated) throw new Error("Failed to update resume");
  return updated;
}

export async function deleteResume(id: string): Promise<void> {
  const db = await getDatabase();
  await db.query("DELETE FROM resumes WHERE id = $1", [id]);
}

export async function countResumes(): Promise<number> {
  const db = await getDatabase();
  const result = await db.query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM resumes",
  );
  return Number(result.rows[0]?.count ?? 0);
}
