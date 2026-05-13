import { IsBoolean, IsNotEmpty } from 'class-validator';

export class UpdateSignatureStatusDto {
  @IsNotEmpty()
  @IsBoolean()
  isActive: boolean;
}