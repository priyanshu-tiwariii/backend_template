import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppConfigModule } from '../config/config.module';
import { CoreModule } from './core/core.module';
import { AuthModule } from './features/auth/auth.module';
import { IpTrackingMiddleware } from './core/middlewares/ip-tracking.middleware';
import { SecurityHeadersMiddleware } from './core/middlewares/security-headers.middleware';

@Module({
  imports: [
    AppConfigModule,
    CoreModule,

    // ── Rate Limiting ────────────────────────────────────────
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        throttlers: [
          {
            ttl: config.get<number>('app.throttleTtl', 60000),
            limit: config.get<number>('app.throttleLimit', 60),
          },
        ],
      }),
    }),

    // ── Feature Modules ──────────────────────────────────────
    AuthModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(IpTrackingMiddleware, SecurityHeadersMiddleware)
      .forRoutes('*');
  }
}
