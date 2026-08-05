import { IsNotEmpty, IsString, IsOptional, IsDateString, IsNumber, MaxLength, IsBoolean } from 'class-validator';

export class CreateAccountDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  fullName: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  rank?: string;

  @IsOptional()
  @IsString() // Xác nhận là chuỗi chữ
  @MaxLength(100)
  position?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  unit?: string;

  @IsNotEmpty()
  @IsDateString()
  start_date: string;

  @IsOptional()
  @IsDateString()
  end_date?: string;

  @IsOptional()
  @IsNumber()
  is_active?: boolean;

   // 👇 Cờ xác nhận: true = người dùng đã xác nhận vẫn muốn tạo dù trùng
   @IsOptional()
   @IsBoolean()
   force?: boolean;
}