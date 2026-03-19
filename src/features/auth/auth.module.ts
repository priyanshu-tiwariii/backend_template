import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { AuthController } from './presentation/auth.controller';
import { LoginHandler } from './domain/commands/login/login.handler';
import { RegisterHandler } from './domain/commands/register/register.handler';
import { AuthRepository } from './data/auth.repository';

export const AUTH_REPOSITORY = Symbol('AUTH_REPOSITORY');

const CommandHandlers = [LoginHandler, RegisterHandler];

@Module({
  imports: [CqrsModule],
  controllers: [AuthController],
  providers: [
    ...CommandHandlers,
    {
      provide: AUTH_REPOSITORY,
      useClass: AuthRepository,
    },
  ],
  exports: [AUTH_REPOSITORY],
})
export class AuthModule {}
