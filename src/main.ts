import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { LoggerService } from './core/logger/logger.service';
import { GlobalExceptionFilter } from './core/exceptions/global-exception.filter';
import { HttpExceptionFilter } from './core/exceptions/http-exception.filter';
import { ResponseTransformInterceptor } from './core/interceptors/response-transform.interceptor';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  const logger = app.get(LoggerService);
  const config = app.get(ConfigService);

  app.useLogger(logger);

  // ── Security ─────────────────────────────────────────────
  app.use(helmet());
  app.enableCors();

  // ── Global pipes, filters, interceptors ──────────────────
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.useGlobalFilters(
    new GlobalExceptionFilter(logger),
    new HttpExceptionFilter(logger),
  );
  app.useGlobalInterceptors(new ResponseTransformInterceptor());

  // ── Start ────────────────────────────────────────────────
  const port = config.get<number>('app.port', 3000);
  const appName = config.get<string>('app.name', 'yukto-bot-backend');

  await app.listen(port);
  logger.log(`🚀 ${appName} is running on port ${port}`, 'Bootstrap');
}

bootstrap();
