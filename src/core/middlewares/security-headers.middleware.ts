import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

/**
 * Adds additional security headers beyond what Helmet provides.
 * Helmet covers the basics; this middleware adds application-specific headers.
 */
@Injectable()
export class SecurityHeadersMiddleware implements NestMiddleware {
  use(_req: Request, res: Response, next: NextFunction): void {
    // Prevent browsers from caching sensitive API responses
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    // Prevent MIME-type sniffing (reinforces Helmet's noSniff)
    res.setHeader('X-Content-Type-Options', 'nosniff');

    // Restrict information leakage
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    // Permission policy
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), payment=()',
    );

    next();
  }
}
