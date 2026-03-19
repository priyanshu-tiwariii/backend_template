import { IsUUID } from 'class-validator';

/**
 * Validates that a route :id parameter is a valid UUID.
 * Use as @Param() params: IdParamDto
 */
export class IdParamDto {
  @IsUUID()
  id!: string;
}
