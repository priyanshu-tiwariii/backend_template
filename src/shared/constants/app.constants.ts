/**
 * Application-wide constants
 */
export const APP_CONSTANTS = {
  /** Default pagination settings */
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,

  /** API versioning */
  API_VERSION: 'v1',
  API_PREFIX: 'api/v1',

  /** Token types */
  TOKEN_TYPE_BEARER: 'Bearer',

  /** Headers */
  HEADER_TENANT_ID: 'x-tenant-id',
  HEADER_CORRELATION_ID: 'x-correlation-id',
} as const;
