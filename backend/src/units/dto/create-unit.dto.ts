import { IsEnum, IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { UnitType } from 'src/units/unit.entity';

export class CreateUnitDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsNumber()
  @IsNotEmpty()
  parentId: number;

  @IsEnum(UnitType) // 👈 BẮT BUỘC PHẢI CÓ DÒNG NÀY
  @IsNotEmpty()
  type: UnitType;
}