import type { FastifyInstance } from 'fastify';
import { listCategories } from '../../services/categories.service';

export async function categoriesRoute(app: FastifyInstance) {
  app.get('/api/categories', async () => {
    return listCategories();
  });
}