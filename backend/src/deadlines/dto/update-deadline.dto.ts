// src/deadlines/dto/update-deadline.dto.ts
import { PartialType } from '@nestjs/swagger';
import { CreateDeadlineDto } from './create-deadline.dto';
import { IsNumber, IsOptional, Min } from 'class-validator';

export class UpdateDeadlineDto extends PartialType(CreateDeadlineDto) {
  @IsOptional()
  @IsNumber()
  @Min(1)
  requiredCount?: number;
}
