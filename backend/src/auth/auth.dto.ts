import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'ludoan575' })
  username: string;

  @ApiProperty({ example: '123456' })
  password: string;

  @ApiProperty({ enum: ['ADMIN', 'USER'], default: 'USER' })
  role?: 'ADMIN' | 'USER';

   @ApiProperty({ example: 3 })   // id của đơn vị
  @IsInt()
  unitId: number; 
}

export class LoginDto {
  @ApiProperty({ example: 'ludoan575' })
  @IsString()
  username: string;

  @ApiProperty({ example: '123456' })
  @IsString()
  @MinLength(6)
  password: string;
}
export class ChangePasswordDto {
  @IsString()
  oldPassword: string;

  @IsString()
  @MinLength(6)
  newPassword: string;
}
