import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';
import appConfig from './app.config';
import authConfig from './auth.config';
import cacheConfig from './cache.config';
import databaseConfig from './database.config';
import queueConfig from './queue.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.local'],
      load: [appConfig, authConfig, cacheConfig, databaseConfig, queueConfig],
      validationSchema: Joi.object({
        NODE_ENV: Joi.string()
          .valid('development', 'production', 'test', 'staging')
          .default('development'),
        APP_PORT: Joi.number().default(3000),
        APP_NAME: Joi.string().default('yukto-bot-backend'),
        API_PREFIX: Joi.string().default('api/v1'),

        // ── Required — app refuses to start without these ──
        DATABASE_URL: Joi.string().uri().required().messages({
          'any.required': 'DATABASE_URL is required. Set it in your .env file.',
          'string.uri': 'DATABASE_URL must be a valid URI.',
        }),
        JWT_SECRET: Joi.string().min(16).required().messages({
          'any.required': 'JWT_SECRET is required. Set it in your .env file.',
          'string.min': 'JWT_SECRET must be at least 16 characters long.',
        }),
        REDIS_URL: Joi.string().uri().required().messages({
          'any.required': 'REDIS_URL is required. Set it in your .env file.',
          'string.uri': 'REDIS_URL must be a valid URI.',
        }),

        JWT_EXPIRES_IN: Joi.string().default('15m'),
        JWT_REFRESH_SECRET: Joi.string().default(''),
        JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),
        CACHE_TTL: Joi.number().default(300),
        QUEUE_DEFAULT_ATTEMPTS: Joi.number().default(3),
        QUEUE_DEFAULT_BACKOFF: Joi.number().default(1000),
        THROTTLE_TTL: Joi.number().default(60000),
        THROTTLE_LIMIT: Joi.number().default(60),
      }),
      validationOptions: {
        abortEarly: true,
        allowUnknown: true,
      },
    }),
  ],
})
export class AppConfigModule {}
