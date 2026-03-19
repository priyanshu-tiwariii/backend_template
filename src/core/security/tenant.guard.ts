import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { LoggerService } from '../logger/logger.service';

/**
 * TenantGuard — ensures the authenticated user has a tenantId.
 *
 * All non-auth routes must be scoped to a tenant. This guard
 * rejects requests where the user's JWT does not contain a tenantId.
 */
@Injectable()
export class TenantGuard implements CanActivate {
  constructor(private readonly logger: LoggerService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Record<string, unknown>>();
    const user = request['user'] as { tenantId?: string } | undefined;

    if (!user?.tenantId) {
      this.logger.warn('Request rejected: missing tenantId in JWT payload', 'TenantGuard');
      throw new ForbiddenException('Tenant context is required');
    }

    return true;
  }
}
