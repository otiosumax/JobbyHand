import { db, pool } from './client';
import { categories, cities } from './schema';

const CATEGORIES = [
  { id: 'plumbing', name: 'Сантехника' },
  { id: 'electric', name: 'Электрика' },
  { id: 'cleaning', name: 'Уборка' },
  { id: 'furniture', name: 'Сборка мебели' },
  { id: 'appliance-repair', name: 'Ремонт техники' },
];

const CITIES = [
  { slug: 'moscow', name: 'Москва' },
];

async function main() {
  await db.insert(categories).values(CATEGORIES).onConflictDoNothing();
  await db.insert(cities).values(CITIES).onConflictDoNothing();
  console.log(`Seeded: ${CATEGORIES.length} categories, ${CITIES.length} cities`);
}

main()
  .catch((err) => { console.error(err); process.exitCode = 1; })
  .finally(() => pool.end());