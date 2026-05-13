import {
  IsBoolean,
  IsDateString,
  IsInt,
  IsOptional,
  IsArray,
  IsString,
  IsEnum,
  Min,
  Max
} from "class-validator";
import { Type } from "class-transformer";
import { AssignedByType } from "../deadline.entity";

export class CreateDeadlineDto {
  @IsString()
  @IsOptional()
  title: string;

  @IsInt()
  @Min(1)
  @Max(53)
  week: number;

  @IsInt()
  @Min(1)
  @Max(12)
  month: number;

  @IsInt()
  @Min(2024)
  year: number;

  @IsDateString()
  dueDate: string;

  @IsBoolean()
  @IsOptional()
  appliesToAll: boolean;

  // ✅ Cho phép chọn nhiều đơn vị nhận
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  @Type(() => Number)
  unitIds?: number[];

  // ⭐ Mới: Số lượng giáo án yêu cầu (Nhập/Chọn)
  @IsOptional()
  @IsInt({ message: "Số lượng yêu cầu phải là số nguyên" })
  @Min(1, { message: "Số lượng yêu cầu tối thiểu là 1" })
  @Type(() => Number) // 🔥 Quan trọng: Chuyển đổi dữ liệu từ FE (string) sang number
  requiredCount?: number = 1;

  // ⭐ Mới: Cấp thực hiện giao bài
  @IsEnum(AssignedByType)
  @IsOptional()
  assignedBy?: AssignedByType;

  // ⭐ Mới: ID đơn vị thực hiện giao (nếu là cấp Tiểu đoàn/Đại đội giao xuống)
  @IsInt()
  @IsOptional()
  assignedByUnitId?: number;
}