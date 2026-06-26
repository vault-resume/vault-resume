import { getDatabase } from "./database";
import type { KnowledgeChunk } from "./types";
import { generateId } from "@/lib/utils";

function rowToChunk(row: Record<string, unknown>): KnowledgeChunk {
  return {
    id: row.id as string,
    resume_id: (row.resume_id as string) ?? null,
    source_type: row.source_type as KnowledgeChunk["source_type"],
    content: row.content as string,
    metadata:
      typeof row.metadata === "string"
        ? JSON.parse(row.metadata)
        : (row.metadata as Record<string, unknown>),
    created_at: String(row.created_at),
  };
}

export async function addKnowledgeChunk(input: {
  resume_id?: string | null;
  source_type: KnowledgeChunk["source_type"];
  content: string;
  metadata?: Record<string, unknown>;
  embedding?: number[];
}): Promise<KnowledgeChunk> {
  const db = await getDatabase();
  const id = generateId();
  const embeddingLiteral = input.embedding
    ? `[${input.embedding.join(",")}]`
    : null;

  await db.query(
    `INSERT INTO knowledge_chunks (id, resume_id, source_type, content, metadata, embedding)
     VALUES ($1, $2, $3, $4, $5, $6::vector)`,
    [
      id,
      input.resume_id ?? null,
      input.source_type,
      input.content,
      JSON.stringify(input.metadata ?? {}),
      embeddingLiteral,
    ],
  );

  const result = await db.query("SELECT * FROM knowledge_chunks WHERE id = $1", [
    id,
  ]);
  return rowToChunk(result.rows[0] as Record<string, unknown>);
}

export async function listKnowledgeByResume(
  resumeId: string,
): Promise<KnowledgeChunk[]> {
  const db = await getDatabase();
  const result = await db.query(
    "SELECT id, resume_id, source_type, content, metadata, created_at FROM knowledge_chunks WHERE resume_id = $1 ORDER BY created_at DESC",
    [resumeId],
  );
  return result.rows.map((row) => rowToChunk(row as Record<string, unknown>));
}

export async function searchKnowledge(
  queryEmbedding: number[],
  options?: { resumeId?: string; limit?: number; threshold?: number },
): Promise<Array<KnowledgeChunk & { similarity: number }>> {
  const db = await getDatabase();
  const limit = options?.limit ?? 5;
  const threshold = options?.threshold ?? 0.5;
  const embeddingLiteral = `[${queryEmbedding.join(",")}]`;

  const resumeFilter = options?.resumeId
    ? "AND resume_id = $3"
  : "";
  const params: unknown[] = [embeddingLiteral, threshold];
  if (options?.resumeId) params.push(options.resumeId);

  const result = await db.query(
    `SELECT id, resume_id, source_type, content, metadata, created_at,
            1 - (embedding <=> $1::vector) AS similarity
     FROM knowledge_chunks
     WHERE embedding IS NOT NULL
       AND 1 - (embedding <=> $1::vector) >= $2
       ${resumeFilter}
     ORDER BY embedding <=> $1::vector
     LIMIT ${limit}`,
    params,
  );

  return result.rows.map((row) => ({
    ...rowToChunk(row as Record<string, unknown>),
    similarity: Number((row as Record<string, unknown>).similarity),
  }));
}

export async function deleteKnowledgeChunk(id: string): Promise<void> {
  const db = await getDatabase();
  await db.query("DELETE FROM knowledge_chunks WHERE id = $1", [id]);
}
