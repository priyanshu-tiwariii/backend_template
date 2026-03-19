import {
  ExceptionFilter,
  Catch,
  HttpException,
  ArgumentsHost,
} from '@nestjs/common';
import { Response } from 'express';
import { LoggerService } from '../logger/logger.service';

/**
 * Catches NestJS HttpExceptions (400, 401, 403, 404, etc.)
 * and normalizes the response shape.
 */
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: LoggerService) {}

  catch(exception: HttpException, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    let message: string | string[] = exception.message;
    let code = 'HTTP_ERROR';

    if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
      const body = exceptionResponse as Record<string, unknown>;
      message = (body['message'] as string | string[]) ?? message;
      code = (body['error'] as string) ?? code;
    }

    this.logger.warn(
      `HTTP ${status}: ${JSON.stringify(message)}`,
      'HttpExceptionFilter',
    );

    response.status(status).json({
      success: false,
      error: {
        code,
        message,
        statusCode: status,
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    });
  }
}
