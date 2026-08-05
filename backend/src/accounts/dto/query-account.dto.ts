import { Type } from "class-transformer";
import { IsNumber, IsOptional, IsString } from "class-validator";

export class QueryAccountDto {
    @IsOptional()
    @IsString()
    search?: string;
  
    @IsOptional()
    @IsString()
    unit?: string; // Khớp với yêu cầu filter theo đơn vị của bạn
  
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    is_active?: number; // Khớp với yêu cầu filter trạng thái hoạt động
  
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    page?: number = 1;
  
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    limit?: number = 10;
  }