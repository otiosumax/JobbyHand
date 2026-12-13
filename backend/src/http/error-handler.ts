import type { FastifyInstance, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import { ApiError, internalError } from './errors';
import { renderErrorPage } from './html';

const GO_ROUTE = /^\/api\/listings\/[^/]+\/go(?:\?.*)?$/;

function isGoRequest(request: FastifyRequest): boolean {
  return GO_ROUTE.test(request.url);
}

function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (error instanceof ZodError) {
    const issue = error.issues[0];
    const field = issue?.path?.length ? String(issue.path[0]) : undefined;
    return new ApiError(400, 'invalid_parameter', issue?.message ?? 'invalid parameter', field);
  }

  return internalError();
}

export function registerErrorHandler(app: FastifyInstance) {
  app.setErrorHandler((error, request, reply) => {
    const apiError = toApiError(error);

    if (apiError.status >= 500) {
      request.log.error({ err: error }, 'request failed');
    }

    // /go — навигация браузера, ошибки отдаём HTML
    if (isGoRequest(request)) {
      return reply
        .status(apiError.status)
        .header('cache-control', 'no-store')
        .type('text/html; charset=utf-8')
        .send(renderErrorPage(apiError));
    }

    const body: { error: { code: string; message: string; field?: string } } = {
      error: { code: apiError.code, message: apiError.message },
    };
    if (apiError.field) body.error.field = apiError.field;

    return reply.status(apiError.status).send(body);
  });

  app.setNotFoundHandler((request, reply) => {
    if (isGoRequest(request)) {
      return reply.status(404).header('cache-control', 'no-store')
        .type('text/html; charset=utf-8').send(renderErrorPage(new ApiError(404, 'not_found', 'listing not found')));
    }
    return reply.status(404).send({
      error: { code: 'not_found', message: 'route not found' },
    });
  });
}