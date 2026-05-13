import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { UnitsService } from './units.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/Guard/jwt-auth.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { RolesGuard } from 'src/auth/Guard/roles.guard';
import { CreateUnitDto } from './dto/create-unit.dto';

@ApiBearerAuth('jwt')
@ApiTags('Units')
@UseGuards(JwtAuthGuard)
@Controller('units')
export class UnitsController {
  constructor(private readonly service: UnitsService) {}

  // ⬅️ Lấy toàn bộ đơn vị (nếu cần)
  @Get()
  getAll() {
    return this.service.findAll();
  }

  /**
   * LẤY DANH SÁCH ĐƠN VỊ CẤP DƯỚI
   * Ví dụ: user thuộc Tiểu đoàn 3 → lấy toàn bộ Đại đội phía dưới
   */
  @Get('children')
  async getChildren(@Req() req) {
    const user = req.user; // JWT payload từ JwtAuthGuard

    if (!user?.unitId) {
      return []; 
    }

    return this.service.getChildrenUnits(user.unitId, user.unitType);
  }
  @Get("tree")
async getTree() {
  return this.service.getTree(); // viết bên dưới
}
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Patch("swap")
  async swapUnits(
  @Body("unitAId") unitAId: number,
  @Body("unitBId") unitBId: number,
  @Req() req,
) {

  if (!unitAId || !unitBId) {
    throw new BadRequestException(
      "unitAId và unitBId là bắt buộc",
    );
  }

  return this.service.swapUnits(
    Number(unitAId),
    Number(unitBId),
    req.user, // 👈 ADMIN thực hiện
    req,      // 👈 IP, User-Agent
  );
}
@Get("swap-logs")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("ADMIN")
getSwapLogs() {
  return this.service.getUnitLogs();
}
// @Post()
//   @Roles("ADMIN")
//   async create(@Body() dto: CreateUnitDto) {
//     return this.service.create(dto);
//   }
@Post()
@Roles("ADMIN")
create(
  @Body() dto: CreateUnitDto,
  @Req() req,
) {
  return this.service.create(dto, req.user, req);
}
@Delete("platoon/:id")
  @Roles("ADMIN")
  deletePlatoon(
    @Param("id") id: string,
    @Req() req: any,
  ) {
    return this.service.deletePlatoon(
      Number(id),
      req.user,
      req,
    );
  }

}
