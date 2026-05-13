// src/deadlines/deadlines.controller.ts
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
  UseInterceptors,
  Query
} from '@nestjs/common';
import { DeadlinesService } from './deadlines.service';
import { CreateDeadlineDto } from './dto/create-deadline.dto';
import { UpdateDeadlineDto } from './dto/update-deadline.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/Guard/roles.guard';
import { JwtAuthGuard } from '../auth/Guard/jwt-auth.guard';
import { UserActivityInterceptor } from 'src/common/interceptors/user-activity.interceptor';

@Controller('deadlines')
// @UseInterceptors(UserActivityInterceptor)
@UseGuards(JwtAuthGuard, RolesGuard)
export class DeadlinesController {
  constructor(private readonly deadlinesService: DeadlinesService) {
  }

  // @Post()
  // @Roles('ADMIN')
  // create(@Body() dto: CreateDeadlineDto) {
  //   return this.deadlinesService.create(dto);
  // }
  @Post()
@UseGuards(JwtAuthGuard)
create(@Body() dto: CreateDeadlineDto, @Req() req) {
  return this.deadlinesService.create(dto, req.user); 
}

  @Get()
@Roles('ADMIN')
async findAll() {
  const data = await this.deadlinesService.findAll();
  return data;
}

  @Patch(':id')
  @Roles('ADMIN')
  update(@Param('id') id: string, @Body() dto: UpdateDeadlineDto) {
    return this.deadlinesService.update(+id, dto);
  }

  @Delete(':id')
  @Roles('ADMIN')
  remove(@Param('id') id: string) {
    return this.deadlinesService.remove(+id);
  }

  // 🔥 USER xem deadline của ĐƠN VỊ MÌNH
  @Get('my')
@UseGuards(JwtAuthGuard)
async findMy(@Req() req) {
  const data = await this.deadlinesService.getForUnit(req.user.unitId);
  
  return data;
}
 @Get("nearest")
  async getNearestDeadline(@Req() req: any) {
    
    return this.deadlinesService.getNearestDeadline(req.user);
  }


  @Get('by-unit/:unitId')
getForUnit(@Param('unitId') unitId: number) {
  return this.deadlinesService.getForUnit(unitId);
}


// ============================================================
  // 📌 API THỐNG KÊ ĐỊNH MỨC TIỂU ĐOÀN (MỚI THÊM)
  // ============================================================
  @Get('stats/units') // Đổi từ 'stats/battalion' thành 'stats/units' để khớp với FE
  async getUnitStats(@Query('type') type: string) {
    // Nếu không truyền type, mặc định lấy TIEU_DOAN
    const unitType = type || 'TIEU_DOAN';
    return await this.deadlinesService.getUnitStatsByType(unitType);
  }
}
