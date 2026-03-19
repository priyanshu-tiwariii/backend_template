import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

/**
 * Extracts the current authenticated user (or a specific property)
 * from the request object.
 *
 * Usage:
 *   @CurrentUser()         user          → full user object
 *   @CurrentUser('id')     userId        → just the id field
 *   @CurrentUser('email')  userEmail     → just the email field
 */
export const CurrentUser = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext): unknown => {
    const request = ctx.switchToHttp().getRequest<Request>();
    const user = (request as unknown as Record<string, unknown>)['user'];
    if (!user) return undefined;
    return data ? (user as Record<string, unknown>)[data] : user;
  },
);
