import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsEnum, IsString, IsOptional, IsNotEmpty } from 'class-validator';
import { LessonPlanValidStatus } from '../lesson-plan.entity'; // Đảm bảo đúng đường dẫn tới file entity chứa enum
import { Type } from "class-transformer";

export class CreateLessonPlanDto {
  @ApiProperty({ example: 12, description: 'ID của hạn nộp kế hoạch' })
  @IsInt()
  @IsNotEmpty()
  deadlineId: number;

  @ApiProperty({ enum: ['DA_KY', 'CHUA_KY'], default: 'CHUA_KY', description: 'Trạng thái ký duyệt tổng quan' })
  @IsEnum(['DA_KY', 'CHUA_KY'])
  @IsOptional() // Thường khi upload mới, hệ thống tự nhận CHUA_KY nên có thể để optional
  status: 'DA_KY' | 'CHUA_KY';

  @ApiProperty({ example: 'Giáo án Quân sự tuần 1', description: 'Tiêu đề giáo án' })
  @IsString()
  @IsNotEmpty() // Đảm bảo Frontend luôn gửi formData.append("title", "...")
  title: string;

  @ApiProperty({ 
    enum: LessonPlanValidStatus, 
    default: LessonPlanValidStatus.VALID,
    description: 'Trạng thái kiểm tra tính hợp lệ kỹ thuật/nghiệp vụ của tệp' 
  })
  @IsEnum(LessonPlanValidStatus)
  @IsOptional() // Backend tự quét file tính toán trạng thái này, hoặc nhận từ luồng trung gian nên để optional
  isValid?: LessonPlanValidStatus;

  // ✅ Giữ lại trường này để xử lý ghi đè/bỏ qua cảnh báo ký số từ Frontend
  @ApiProperty({ example: 'true', required: false, description: 'Cờ cưỡng ép tải lên khi chưa ký' })
  @IsOptional()
  @IsString()
  forceUpload?: string;
}
export class GetLessonStatsDto {
  @IsInt()
  @Type(() => Number)
  year: number;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  month?: number;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  week?: number;
}