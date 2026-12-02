import { create, insert, search, type AnyOrama } from "@orama/orama";

export async function buildOramaIndex<T extends Record<string, unknown>>(
  docs: T[],
  schema: Record<string, "string" | "number" | "boolean">,
): Promise<AnyOrama> {
  const db = await create({ schema });
  for (const doc of docs) {
    await insert(db, doc);
  }
  return db;
}

export async function queryOramaIndex<T extends Record<string, unknown>>(
  db: AnyOrama,
  term: string,
  limit = 20,
): Promise<T[]> {
  if (!term.trim()) return [];
  const res = await search(db, { term, limit });
  return res.hits.map((hit) => hit.document as unknown as T);
}
