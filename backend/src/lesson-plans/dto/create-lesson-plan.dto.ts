import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsEnum, IsString, IsOptional } from 'class-validator';

export class CreateLessonPlanDto {
  @ApiProperty({ example: 12 })
  @IsInt()
  deadlineId: number;

  @ApiProperty({ enum: ['DA_KY', 'CHUA_KY'], default: 'CHUA_KY' })
  @IsEnum(['DA_KY', 'CHUA_KY'])
  status: 'DA_KY' | 'CHUA_KY';

  @IsString()
  title: string; // Đảm bảo Frontend luôn gửi formData.append("title", "tên_gì_đó")
  
  // ✅ Thêm trường này để hết lỗi "should not exist"
  @IsOptional()
  @IsString()
  forceUpload?: string;
}
