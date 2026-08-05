import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Length, ValidateIf } from 'class-validator';
import { LessonPlanValidStatus } from 'src/lesson-plans/lesson-plan.entity';

export class UpdateStatusDto {
  @ApiProperty({ 
    description: 'Trạng thái phê duyệt của giáo án',
    enum: ['DA_KY', 'CHUA_KY'],
    example: 'DA_KY'
  })
  @IsNotEmpty({ message: 'Trạng thái không được để trống' })
  @IsIn(['DA_KY', 'CHUA_KY'], { message: 'Trạng thái phải là DA_KY hoặc CHUA_KY' })
  status: 'DA_KY' | 'CHUA_KY';

  @IsNotEmpty({ message: 'ID chữ ký số không được để trống' })
  @IsInt({ message: 'ID chữ ký số phải là số nguyên' })
  signatureId: number;

  @IsOptional()
  @IsString()
  @Length(4, 6, { message: 'Mã PIN phê duyệt phải từ 4 đến 6 số' })
  pinHash?: string; // Chỉ bắt buộc khi status = 'DA_KY'

  @IsOptional()
  @IsString()
  comment?: string; // 📝 Lời nhận xét / Lý do từ chối của Chỉ huy khi bấm Không Duyệt
}
export class UpdateValidDto {
  @IsEnum(LessonPlanValidStatus)
  status: LessonPlanValidStatus;

  @IsOptional()
  @IsString({ message: 'Vui lòng nhập lý do khi từ chối hoặc báo lỗi' })
  note?: string; 
}