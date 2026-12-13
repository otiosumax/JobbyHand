import { asc, eq } from 'drizzle-orm';
import { db } from '../db/client';
import { categories } from '../db/schema';

export async function listCategories() {
  const items = await db
    .select({ id: categories.id, name: categories.name })
    .from(categories)
    .orderBy(asc(categories.name), asc(categories.id));

  return { items };
}

export async function categoryExists(id: string): Promise<boolean> {
  const rows = await db
    .select({ id: categories.id })
    .from(categories)
    .where(eq(categories.id, id))
    .limit(1);
  return rows.length > 0;
}