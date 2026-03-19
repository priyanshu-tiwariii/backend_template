import { Role } from './roles.enum';

/**
 * PERMISSIONS_MATRIX
 * ──────────────────
 * Maps each role to the additional roles it "includes".
 *
 * Example: An ADMIN can do everything a MANAGER, MEMBER, and VIEWER can do.
 * A SUPER_ADMIN inherits all roles.
 *
 * Usage: RolesGuard checks if the user's role or any of its
 *        included roles match the required roles on a route.
 */
export const PERMISSIONS_MATRIX: Record<Role, Role[]> = {
  [Role.SUPER_ADMIN]: [Role.ADMIN, Role.MANAGER, Role.MEMBER, Role.VIEWER],
  [Role.ADMIN]: [Role.MANAGER, Role.MEMBER, Role.VIEWER],
  [Role.MANAGER]: [Role.MEMBER, Role.VIEWER],
  [Role.MEMBER]: [Role.VIEWER],
  [Role.VIEWER]: [],
};
