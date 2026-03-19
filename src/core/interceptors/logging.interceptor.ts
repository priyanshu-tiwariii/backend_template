import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { LoggerService } from '../logger/logger.service';
import { Request, Response } from 'express';

/**
 * Logs every incoming HTTP request and its response time.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(private readonly logger: LoggerService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    const { method, originalUrl } = request;
    const startTime = Date.now();

    this.logger.log(`→ ${method} ${originalUrl}`, 'HTTP');

    return next.handle().pipe(
      tap(() => {
        const elapsed = Date.now() - startTime;
        this.logger.log(
          `← ${method} ${originalUrl} ${response.statusCode} [${elapsed}ms]`,
          'HTTP',
        );
      }),
    );
  }
}
