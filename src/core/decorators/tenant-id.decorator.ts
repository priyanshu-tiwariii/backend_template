import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

/**
 * Extracts the tenant ID from the authenticated user on the request.
 *
 * Usage:
 *   @TenantId() tenantId: string
 */
export const TenantId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest<Request>();
    const user = (request as unknown as Record<string, unknown>)['user'] as
      | Record<string, unknown>
      | undefined;
    return (user?.['tenantId'] as string) ?? '';
  },
);
