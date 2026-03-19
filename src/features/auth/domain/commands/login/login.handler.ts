import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { SignOptions } from 'jsonwebtoken';
import * as jwt from 'jsonwebtoken';
import { LoginCommand } from './login.command';
import { IAuthRepository } from '../../interfaces/auth-repository.interface';
import { AUTH_REPOSITORY } from '../../../auth.module';
import { LoggerService } from '../../../../../core/logger/logger.service';
import { comparePassword } from '../../../../../shared/utils/hash.util';

@CommandHandler(LoginCommand)
export class LoginHandler implements ICommandHandler<LoginCommand> {
  constructor(
    @Inject(AUTH_REPOSITORY)
    private readonly authRepository: IAuthRepository,
    private readonly config: ConfigService,
    private readonly logger: LoggerService,
  ) {}

  async execute(command: LoginCommand): Promise<{ accessToken: string; refreshToken: string }> {
    this.logger.log(`Login attempt for email: ${command.email}`, 'AuthLogin');

    const user = await this.authRepository.findByEmail(command.email);

    if (!user) {
      this.logger.warn(`Login failed: user not found for ${command.email}`, 'AuthLogin');
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordValid = comparePassword(command.password, user.passwordHash, user.salt);

    if (!passwordValid) {
      this.logger.warn(`Login failed: invalid password for ${command.email}`, 'AuthLogin');
      throw new UnauthorizedException('Invalid email or password');
    }

    const jwtSecret = this.config.get<string>('auth.jwtSecret')!;
    const jwtExpiresIn = this.config.get<string>('auth.jwtExpiresIn', '15m');
    const jwtRefreshSecret = this.config.get<string>('auth.jwtRefreshSecret')!;
    const jwtRefreshExpiresIn = this.config.get<string>('auth.jwtRefreshExpiresIn', '7d');

    const payload = {
      sub: user.id,
      email: user.email,
      tenantId: user.tenantId,
      role: user.role,
    };

    const accessToken = jwt.sign(payload, jwtSecret, { expiresIn: jwtExpiresIn } as SignOptions);
    const refreshToken = jwt.sign({ sub: user.id }, jwtRefreshSecret, {
      expiresIn: jwtRefreshExpiresIn,
    } as SignOptions);

    this.logger.log(`Login successful for user: ${user.id}`, 'AuthLogin');

    return { accessToken, refreshToken };
  }
}
