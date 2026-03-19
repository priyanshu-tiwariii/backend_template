import { IsDateString, IsOptional } from 'class-validator';

/**
 * Reusable DTO for filtering by date range.
 * Use as a query parameter on list/report endpoints.
 */
export class DateRangeDto {
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @IsDateString()
  @IsOptional()
  endDate?: string;
}
