import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength, IsEnum, IsInt } from 'class-validator';


export class CreateUserDto {
@ApiProperty({ example: 'nguyenvana' })
@IsString()
username: string;


@ApiProperty({ example: '123456' })
@IsString()
@MinLength(4)
password: string;


@ApiProperty({ enum: ['USER', 'ADMIN'], example: 'USER' })
@IsEnum(['USER', 'ADMIN'])
role: string;


@ApiProperty({ example: 1 })
@IsInt()
unitId: number;
}