import { IsNotEmpty, IsString, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateDigitalSignatureDto {
  @IsNotEmpty({ message: 'ID người dùng không được để trống' })
  // ✅ Ép kiểu sang String để vượt qua @IsString bất kể Frontend gửi gì
  @Transform(({ value }) => String(value))
  @IsString({ message: 'userId phải là một chuỗi ký tự' })
  userId: string;

  @IsOptional()
  // ✅ Chuyển "1"/"true" thành true, "0"/"false" thành false
  @Transform(({ value }) => value === 'true' || value === '1' || value === 1)
  isActive?: boolean;
}