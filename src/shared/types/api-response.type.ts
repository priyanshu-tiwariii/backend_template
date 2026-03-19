/**
 * Standard API response envelope.
 * ResponseTransformInterceptor wraps all successful responses in this shape.
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  meta: {
    timestamp: string;
    [key: string]: unknown;
  };
}

/**
 * Error response shape used by exception filters.
 */
export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string | string[];
    statusCode?: number;
  };
  meta: {
    timestamp: string;
  };
}
