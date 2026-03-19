import { IsOptional, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { APP_CONSTANTS } from '../constants/app.constants';

/**
 * Reusable pagination query DTO.
 * Apply to any list endpoint: @Query() pagination: PaginationQueryDto
 */
export class PaginationQueryDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page: number = APP_CONSTANTS.DEFAULT_PAGE;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(APP_CONSTANTS.MAX_PAGE_SIZE)
  @Type(() => Number)
  limit: number = APP_CONSTANTS.DEFAULT_PAGE_SIZE;
}
