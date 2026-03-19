import { Module } from '@nestjs/common';
import { CacheModule as NestCacheModule } from '@nestjs/cache-manager';
import { ConfigService } from '@nestjs/config';
import { CacheService } from './cache.service';

@Module({
  imports: [
    NestCacheModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        store: 'memory',
        ttl: (config.get<number>('cache.ttl', 300)) * 1000,
        /**
         * To switch to Redis, replace the above with:
         *
         * import { redisStore } from 'cache-manager-ioredis-yet';
         *
         * store: await redisStore({
         *   url: config.get<string>('cache.redisUrl'),
         * }),
         *
         * For now we use an in-memory store so the app runs without
         * a Redis connection during initial development.
         */
      }),
    }),
  ],
  providers: [CacheService],
  exports: [CacheService],
})
export class CacheModule {}
