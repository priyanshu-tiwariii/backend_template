/**
 * Centralized cache key definitions.
 * Use these constants to avoid key collisions across features.
 *
 * Convention: FEATURE:ACTION:identifier
 */
export const CACHE_KEYS = {
  AUTH: {
    USER_BY_ID: (id: string) => `auth:user:${id}`,
    USER_BY_EMAIL: (email: string) => `auth:user:email:${email}`,
    REFRESH_TOKEN: (userId: string) => `auth:refresh:${userId}`,
  },
  TENANT: {
    CONFIG: (tenantId: string) => `tenant:config:${tenantId}`,
  },
} as const;
