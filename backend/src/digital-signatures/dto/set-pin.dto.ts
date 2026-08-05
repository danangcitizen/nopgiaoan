import { IsNotEmpty, IsString, Length, Matches } from 'class-validator';

export class SetPinDto {
  @IsNotEmpty({ message: 'Mã PIN không được để trống' })
  @IsString()
  @Length(6, 6, { message: 'Mã PIN phải đúng 6 ký tự số' })
  @Matches(/^\d{6}$/, { message: 'Mã PIN chỉ được chứa số (0-9)' })
  pin: string;
}