/**
 * Extend the Express Request interface to include custom properties
 * set by guards and middlewares.
 */

declare namespace Express {
  interface Request {
    user?: {
      id: string;
      email: string;
      tenantId: string;
      role: string;
    };
    clientIp?: string;
  }
}
