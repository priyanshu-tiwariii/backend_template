import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { LoginDto } from './dtos/login.dto';
import { RegisterDto } from './dtos/register.dto';
import { RefreshTokenDto } from './dtos/refresh-token.dto';
import { LoginCommand } from '../domain/commands/login/login.command';
import { RegisterCommand } from '../domain/commands/register/register.command';

/**
 * Auth routes are public — no AuthGuard or TenantGuard applied.
 * RULE 4: Auth endpoints must be accessible without authentication.
 */
@Controller('api/v1/auth')
export class AuthController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() dto: RegisterDto) {
    return this.commandBus.execute(
      new RegisterCommand(dto.email, dto.password, dto.firstName, dto.lastName),
    );
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginDto) {
    return this.commandBus.execute(new LoginCommand(dto.email, dto.password));
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Body() dto: RefreshTokenDto) {
    // TODO: Implement RefreshTokenCommand with:
    // 1. Verify the refresh token JWT using JWT_REFRESH_SECRET
    // 2. Look up user by token's sub claim via AuthRepository.findById()
    // 3. Generate a new access token + refresh token pair
    // 4. Return { accessToken, refreshToken }
    return {
      accessToken: `refreshed-token-for-${dto.refreshToken}`,
      refreshToken: dto.refreshToken,
    };
  }
}
