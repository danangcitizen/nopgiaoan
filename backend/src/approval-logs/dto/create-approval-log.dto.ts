import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { ApprovalAction } from '../approval-log.entity';

export class CreateApprovalLogDto {
  @IsInt()
  lessonPlanId: number;

  @IsInt()
  approverId: number;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  approverInfo?: string;

  @IsEnum(ApprovalAction)
  action: ApprovalAction | 'SEND' | 'APPROVE' | 'REJECT' | 'FAILED';

  @IsOptional()
  @IsString()
  note?: string;
}