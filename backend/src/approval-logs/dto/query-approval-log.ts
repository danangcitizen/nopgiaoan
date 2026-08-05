import { IsEnum, IsInt, IsOptional, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApprovalAction } from '../approval-log.entity';

export class QueryApprovalLogDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  lessonPlanId?: number;

  @IsOptional()
  @IsEnum(ApprovalAction)
  action?: ApprovalAction;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 20;
}