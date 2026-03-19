import { Module, Global } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { CacheModule } from './cache/cache.module';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './health/health.module';
import { LoggerModule } from './logger/logger.module';

@Global()
@Module({
  imports: [
    CqrsModule.forRoot(),
    CacheModule,
    DatabaseModule,
    HealthModule,
    LoggerModule,
  ],
  exports: [
    CqrsModule,
    CacheModule,
    DatabaseModule,
    LoggerModule,
  ],
})
export class CoreModule {}
