import type { FastifyInstance } from 'fastify';
import { cleanQuery, listingIdSchema, listingsQuerySchema } from '../../validation/query';
import { getListingDetail, listListings } from '../../services/listings.service';

export async function listingsRoute(app: FastifyInstance) {
  app.get('/api/listings', async (request) => {
    const query = listingsQuerySchema.parse(cleanQuery(request.query));
    return listListings(query);
  });

  app.get('/api/listings/:id', async (request) => {
    const { id } = listingIdSchema.parse(request.params);
    return getListingDetail(id, request.log);
  });
}