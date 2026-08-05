import { BadRequestException, Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, Req, Res, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from "@nestjs/swagger";
import { FileInterceptor } from "@nestjs/platform-express";
import type { Response } from "express";

import { LessonPlansService } from "./lesson-plans.service";
import { CreateLessonPlanDto, GetLessonStatsDto } from "./dto/create-lesson-plan.dto";
import { UpdateStatusDto, UpdateValidDto } from "./dto/update-status.dto";
import { lessonPlanStorage } from "../common/lesson-plan.storage";

import { Roles } from "src/auth/decorators/roles.decorator";
import { JwtAuthGuard } from "src/auth/Guard/jwt-auth.guard";
import { RolesGuard } from "src/auth/Guard/roles.guard";
import { SkipAuth } from "src/auth/decorators/skip-auth.decorator";
import { ForceChangePasswordGuard } from "src/auth/Guard/ForceChangePasswordGuard";
import { templateStorage } from "src/common/template.storage";
import { Public } from "src/auth/decorators/public.decorator";

@ApiTags("Lesson Plans")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, ForceChangePasswordGuard)
@Controller("lesson-plans")
export class LessonPlansController {
  constructor(private readonly service: LessonPlansService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Post("upload")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: lessonPlanStorage,
      limits: { fileSize: 100 * 1024 * 1024 },
      fileFilter: (req, file, cb) => {
        if (!file.originalname.toLowerCase().endsWith(".zip")) {
          return cb(new BadRequestException("Chỉ cho phép upload file ZIP, <100MB"), false);
        }
        cb(null, true);
      },
    })
  )
  async upload(@UploadedFile() file: Express.Multer.File, @Body() dto: CreateLessonPlanDto, @Req() req) {
    if (!file) {
      throw new BadRequestException("Thiếu file ZIP");
    }
    const res = await this.service.createSubmission(dto, file, req.user);
    // console.log('logres DTO',dto);

    return res;
  }

  @Get("search_lesson")
  @ApiQuery({ name: "unitId", required: false })
  @ApiQuery({ name: "week", required: false })
  @ApiQuery({ name: "month", required: false })
  search(@Query("unitId") unitId?: string, @Query("week") week?: string, @Query("month") month?: string, @Query("status") status?: string, @Query("keyword") keyword?: string) {
    return this.service.search({
      unitId: unitId ? Number(unitId) : undefined,
      week: week ? Number(week) : undefined,
      month: month ? Number(month) : undefined,
      status,
      keyword,
    });
  }

  @Patch(":id/valid")
  async updateValid(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateValidDto,
    @Req() req // hoặc @CurrentUser() user, tùy bạn đang dùng cách lấy user nào
  ) {
    const user = req.user; // sửa lại theo cấu trúc auth của bạn
    return this.service.updateValid(id, dto.status, dto.note, user);
  }

  @Get(":id/preview")
  async previewLesson(@Param("id", ParseIntPipe) id: number, @Res() res: Response) {
    return this.service.previewLessonFile(id, res);
  }

  @UseGuards(JwtAuthGuard)
  @Post(":id/preview-signature")
  async previewSignature(
    @Param("id") id: string,
    @Body() body: { pin: string },
    @Req() req: any,
    @Res() res: Response // 🎯 Inject đối tượng Response của Express để điều khiển luồng trả về file
  ) {
    const pin = body.pin;
    if (!pin || pin.length !== 6) {
      throw new BadRequestException("Mã PIN phê duyệt bắt buộc phải đúng 6 ký tự số.");
    }

    // Gọi hàm xử lý dựng bản xem trước trong Service
    const { fileBuffer, fileName } = await this.service.generatePreview(Number(id), pin, req.user);

    // 🎯 Thiết lập header trả về dưới dạng file PDF để trình duyệt mở được Tab xem trực tiếp
    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="preview_${fileName}"`,
      "Content-Length": fileBuffer.length,
    });

    // Gửi trực tiếp Buffer nhị phân về Client
    return res.end(fileBuffer);
  }

  @Get("mine")
  getMine(@Req() req) {
    return this.service.findMine(req.user.unitId);
  }

  @Get("my")
  getMy(@Req() req) {
    return this.service.findForUser(req.user.id);
  }

  @Post("upload-template")
  @Roles("ADMIN")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: templateStorage,
      limits: { fileSize: 100 * 1024 * 1024 },
      fileFilter: (req, file, cb) => {
        if (!file.originalname.toLowerCase().endsWith(".zip")) {
          return cb(new BadRequestException("Chỉ cho phép upload file ZIP"), false);
        }
        cb(null, true);
      },
    })
  )
  async uploadTemplate(@UploadedFile() file: Express.Multer.File, @Body() body, @Req() req) {
    // 🔥 GỌI ĐÚNG SERVICE
    return this.service.uploadTemplate(
      req.user, // admin
      body, // dto (title, week, month, year)
      file
    );
  }

  @Get("templates")
  getTemplates(
    @Query("week") week?: string,
    @Query("month") month?: string,
    @Query("year") year?: string,
    @Query("keyword") keyword?: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string
  ) {
    return this.service.getTemplates({
      week: week ? Number(week) : undefined,
      month: month ? Number(month) : undefined,
      year: year ? Number(year) : undefined,
      keyword,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 5,
    });
  }

  @Get("download/:id")
  async downloadLesson(@Param("id", ParseIntPipe) id: number, @Req() req, @Res() res: Response) {
    return this.service.downloadLesson(id, req.user, res);
  }
  // SUBORDINATE
  @Get("subordinate/:deadlineId")
  getSubordinateLessons(@Param("deadlineId", ParseIntPipe) deadlineId: number, @Req() req) {
    return this.service.getSubordinateLessons(deadlineId, req.user);
  }

  @Get("visible")
  getVisible(@Req() req) {
    return this.service.getVisibleLessonPlans(req.user);
  }

  @SkipAuth()
  @Get("stats/monthly")
  getMonthlyStats() {
    return this.service.getMonthlyStats();
  }

  @Get("history")
  getHistory(@Req() req, @Query("page") page = 1, @Query("limit") limit = 8) {
    return this.service.getSubmissionHistory(req.user, +page, +limit);
  }

  // DASHBOARD//////////////////////////////////
  @Get("dashboard/recent-lu-doan")
  async getDashboardRecent() {
    const data = await this.service.getDashboardRecentForLuDoan();
    return data;
  }
  // UN-SUBMITTED//////////////////////////////
  @Get("unsubmitted")
  @Roles("ADMIN")
  getUnsubmitted() {
    return this.service.getUnsubmittedUnits();
  }

  @Delete("group/:groupId")
  removeGroup(@Param("groupId") groupId: number, @Req() req: any, @Body("reason") reason?: string) {
    return this.service.removeGroup(groupId, req.user, reason);
  }

  @Get("search-groups")
  searchGroups(@Query() q) {
    return this.service.searchGroups(q);
  }

  @UseGuards(JwtAuthGuard, ForceChangePasswordGuard)
  @Get("download-group/:groupId")
  async downloadGroupZip(@Param("groupId") groupId: number, @Res() res: Response) {
    return this.service.downloadGroupZip(groupId, res);
  }

  @Public()
  @Get("downloadSingle/:id")
  async downloadSingle(@Param("groupId", ParseIntPipe) id: number, @Res() res: Response) {
    await this.service.downloadSingleZip(id, res);
  }

  // approvalPending///////////////////////////
  @UseGuards(JwtAuthGuard)
  @Get("approvals/pending")
  async getPendingApprovals(@Query() q) {
    // console.log('Dữ liệu query nhận từ Frontend:', q);
    const approverId = Number(q.approverId);
    return this.service.getPendingApprovals(approverId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(":id/approve")
  async approveLessonPlan(
    @Param("id") id: string,
    @Body() body: { pin: string }, // FE sẽ đẩy lên object dạng { pin: "123456" }
    @Req() req: any
  ) {
    if (!req.user || !req.user.id) {
      throw new BadRequestException("Không tìm thấy thông tin Chỉ huy duyệt!");
    }

    const pin = body.pin;
    if (!pin || pin.length !== 6) {
      throw new BadRequestException("Mã PIN phê duyệt bắt buộc phải đúng 6 ký tự số.");
    }

    // Gọi hàm approveSubmission chúng ta đã viết ở bước trước
    return this.service.approveSubmission(Number(id), { pin }, req.user);
  }
}
