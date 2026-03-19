import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, ConflictException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as jwt from 'jsonwebtoken';
import type { SignOptions } from 'jsonwebtoken';
import { RegisterCommand } from './register.command';
import { IAuthRepository } from '../../interfaces/auth-repository.interface';
import { AUTH_REPOSITORY } from '../../../auth.module';
import { UserEntity } from '../../entities/user.entity';
import { LoggerService } from '../../../../../core/logger/logger.service';
import { generateSalt, hashPassword } from '../../../../../shared/utils/hash.util';

@CommandHandler(RegisterCommand)
export class RegisterHandler implements ICommandHandler<RegisterCommand> {
  constructor(
    @Inject(AUTH_REPOSITORY)
    private readonly authRepository: IAuthRepository,
    private readonly config: ConfigService,
    private readonly logger: LoggerService,
  ) {}

  async execute(
    command: RegisterCommand,
  ): Promise<{ accessToken: string; refreshToken: string; userId: string }> {
    this.logger.log(`Registration attempt for email: ${command.email}`, 'AuthRegister');

    // Check if user already exists
    const existing = await this.authRepository.findByEmail(command.email);
    if (existing) {
      this.logger.warn(`Registration failed: email already in use ${command.email}`, 'AuthRegister');
      throw new ConflictException('A user with this email already exists');
    }

    // Hash password
    const salt = generateSalt();
    const passwordHash = hashPassword(command.password, salt);

    // Create user entity
    const user = UserEntity.create({
      email: command.email,
      passwordHash,
      salt,
      firstName: command.firstName,
      lastName: command.lastName ?? '',
    });

    // Persist user
    const created = await this.authRepository.create(user);

    // Generate tokens
    const jwtSecret = this.config.get<string>('auth.jwtSecret')!;
    const jwtExpiresIn = this.config.get<string>('auth.jwtExpiresIn', '15m');
    const jwtRefreshSecret = this.config.get<string>('auth.jwtRefreshSecret')!;
    const jwtRefreshExpiresIn = this.config.get<string>('auth.jwtRefreshExpiresIn', '7d');

    const payload = {
      sub: created.id,
      email: created.email,
      tenantId: created.tenantId,
      role: created.role,
    };

    const accessToken = jwt.sign(payload, jwtSecret, { expiresIn: jwtExpiresIn } as SignOptions);
    const refreshToken = jwt.sign({ sub: created.id }, jwtRefreshSecret, {
      expiresIn: jwtRefreshExpiresIn,
    } as SignOptions);

    this.logger.log(`User registered successfully: ${created.id}`, 'AuthRegister');

    return { accessToken, refreshToken, userId: created.id };
  }
}
