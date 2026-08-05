import { IsNotEmpty, IsString, IsOptional, MaxLength } from 'class-validator';

export class CreatePositionDto {
  @IsNotEmpty({ message: 'Tên chức vụ không được để trống' })
  @IsString()
  @MaxLength(255, { message: 'Tên chức vụ tối đa 255 ký tự' })
  name: string;

  @IsOptional()
  @IsString()
  code?: string;
}