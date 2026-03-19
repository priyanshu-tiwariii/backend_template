import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { Role } from './rbac/roles.enum';
import { PERMISSIONS_MATRIX } from './rbac/permissions.matrix';
import { LoggerService } from '../logger/logger.service';

/**
 * RolesGuard — checks if the authenticated user's role
 * is allowed to access the decorated route.
 *
 * Usage: Pair with @Roles(Role.ADMIN) decorator on controller methods.
 * If no @Roles() decorator is present, the guard allows access (pass-through).
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly logger: LoggerService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // No @Roles() decorator → allow everyone through
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Record<string, unknown>>();
    const user = request['user'] as { role: string } | undefined;

    if (!user) {
      throw new ForbiddenException('No user context found');
    }

    const userRole = user.role as Role;
    const userPermissions = PERMISSIONS_MATRIX[userRole] ?? [];

    const hasRole = requiredRoles.some(
      (role) => userRole === role || userPermissions.includes(role),
    );

    if (!hasRole) {
      this.logger.warn(
        `Access denied: user role "${userRole}" lacks required role [${requiredRoles.join(', ')}]`,
        'RolesGuard',
      );
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}
