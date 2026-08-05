import { IsNotEmpty, IsString, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateDigitalSignatureDto {
  @IsNotEmpty({ message: 'ID người dùng không được để trống' })
  userId: string | number; // Chấp nhận cả string từ FormData gửi lên
  
  @IsOptional()
  // ✅ Chuyển "1"/"true" thành true, "0"/"false" thành false
  @Transform(({ value }) => value === 'true' || value === '1' || value === 1)
  isActive?: boolean;
}