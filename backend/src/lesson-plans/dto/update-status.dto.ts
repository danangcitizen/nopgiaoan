import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsInt } from 'class-validator';


export class UpdateStatusDto {
@ApiProperty({ enum: ['DA_KY', 'CHUA_KY'] })
@IsIn(['DA_KY', 'CHUA_KY'])
status: string;
@IsInt()
  deadlineId: number;
}