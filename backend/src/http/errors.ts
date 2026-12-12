export type ErrorCode = 'invalid_parameter' | 'not_found' | 'gone' | 'internal_error';
export type ErrorStatus = 400 | 404 | 410 | 500;

export class ApiError extends Error {
  constructor(
    public status: ErrorStatus,
    public code: ErrorCode,
    message: string,
    public field?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const invalidParameter = (field: string, message: string) =>
  new ApiError(400, 'invalid_parameter', message, field);

export const notFound = () =>
  new ApiError(404, 'not_found', 'listing not found');

export const gone = () =>
  new ApiError(410, 'gone', 'listing is no longer available');

export const internalError = () =>
  new ApiError(500, 'internal_error', 'unexpected error');