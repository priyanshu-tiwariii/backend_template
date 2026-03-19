import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { LoggerService } from '../logger/logger.service';

/**
 * Tracks the client IP on every incoming request and attaches it
 * to the request object for downstream consumption.
 */
@Injectable()
export class IpTrackingMiddleware implements NestMiddleware {
  constructor(private readonly logger: LoggerService) {}

  use(req: Request, _res: Response, next: NextFunction): void {
    const forwarded = req.headers['x-forwarded-for'];
    const clientIp =
      (typeof forwarded === 'string' ? forwarded.split(',')[0]?.trim() : undefined) ??
      req.socket.remoteAddress ??
      'unknown';

    (req as unknown as Record<string, unknown>)['clientIp'] = clientIp;

    this.logger.debug(`Client IP: ${clientIp} → ${req.method} ${req.originalUrl}`, 'IpTracking');

    next();
  }
}
