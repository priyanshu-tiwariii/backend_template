import { SetMetadata } from '@nestjs/common';
import { Role } from '../security/rbac/roles.enum';

export const ROLES_KEY = 'roles';

/**
 * Decorator to specify which roles are allowed to access a route.
 *
 * Usage:
 *   @Roles(Role.ADMIN, Role.MANAGER)
 *   @Get('admin-dashboard')
 *   getDashboard() { ... }
 */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
