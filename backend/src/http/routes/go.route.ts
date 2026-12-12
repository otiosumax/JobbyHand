import type { FastifyInstance } from 'fastify';
import { listingIdSchema } from '../../validation/query';
import { getRedirectUrl } from '../../services/listings.service';

export async function goRoute(app: FastifyInstance) {
  app.get('/api/listings/:id/go', async (request, reply) => {
    const { id } = listingIdSchema.parse(request.params);
    const url = await getRedirectUrl(id, request.log);

    return reply
      .header('cache-control', 'no-store')
      .redirect(url, 302);
  });
}