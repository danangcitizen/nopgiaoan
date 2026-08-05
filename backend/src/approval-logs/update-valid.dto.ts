// update-valid.dto.ts
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { LessonPlanValidStatus } from 'src/lesson-plans/lesson-plan.entity';

export class UpdateValidDto {
  @IsEnum(LessonPlanValidStatus)
  status: LessonPlanValidStatus;

  @IsOptional()
  @IsString()
  note?: string;
}