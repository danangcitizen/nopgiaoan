  import {
    BadRequestException,
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    Query,
    Req,
    Res,
    UploadedFile,
    UseGuards,
    UseInterceptors,
  } from "@nestjs/common";
  import { ApiBearerAuth, ApiQuery, ApiTags } from "@nestjs/swagger";
  import { FileInterceptor } from "@nestjs/platform-express";
  import type { Response } from "express";

  import { LessonPlansService } from "./lesson-plans.service";
  import { CreateLessonPlanDto } from "./dto/create-lesson-plan.dto";
  import { UpdateStatusDto } from "./dto/update-status.dto";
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

    // =============================
    // GET ALL
    // =============================
    @Get()
    findAll() {
      return this.service.findAll();
    }

    // =============================
    // UPLOAD ZIP
    // =============================

    @Post("upload")
    @UseInterceptors(
      FileInterceptor("file", {
        storage: lessonPlanStorage,
        limits: { fileSize: 100 * 1024 * 1024 },
        fileFilter: (req, file, cb) => {
          if (!file.originalname.toLowerCase().endsWith(".zip")) {
            return cb(
              new BadRequestException("Chỉ cho phép upload file ZIP, <100MB"),
              false
            );
          }
          cb(null, true);
        },
      })
    )
    async upload(
      @UploadedFile() file: Express.Multer.File,
      @Body() dto: CreateLessonPlanDto,
      @Req() req
    ) {
      if (!file) {
        throw new BadRequestException("Thiếu file ZIP");
      }
      const res = await this.service.createSubmission(dto, file, req.user);
      console.log('logres DTO',dto);
      
      return res;
    }

    // =============================
    // SEARCH
    // =============================
    @Get("search_lesson")
    @ApiQuery({ name: "unitId", required: false })
    @ApiQuery({ name: "week", required: false })
    @ApiQuery({ name: "month", required: false })
    search(
      @Query("unitId") unitId?: string,
      @Query("week") week?: string,
      @Query("month") month?: string,
      @Query("status") status?: string,
      @Query("keyword") keyword?: string
    ) {
      return this.service.search({
        unitId: unitId ? Number(unitId) : undefined,
        week: week ? Number(week) : undefined,
        month: month ? Number(month) : undefined,
        status,
        keyword,
      });
    }

    // =============================
    // UPDATE STATUS
    // =============================
    @Patch(":id/status")
    @Roles("ADMIN")
    updateStatus(
      @Param("id", ParseIntPipe) id: number,
      @Body() dto: UpdateStatusDto
    ) {
      return this.service.updateStatus(id, dto);
    }

    // =============================
    // MINE
    // =============================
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
          return cb(
            new BadRequestException("Chỉ cho phép upload file ZIP"),
            false
          );
        }
        cb(null, true);
      },
    })
  )
  async uploadTemplate(
    @UploadedFile() file: Express.Multer.File,
    @Body() body,
    @Req() req
  ) {
    // 🔥 GỌI ĐÚNG SERVICE
    return this.service.uploadTemplate(
      req.user,  // admin
      body,      // dto (title, week, month, year)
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
  async downloadLesson(
    @Param("id", ParseIntPipe) id: number,
    @Req() req,
    @Res() res: Response
  ) {
    return this.service.downloadLesson(id, req.user, res);
  }

    // =============================
    // SUBORDINATE
    // =============================
    @Get("subordinate/:deadlineId")
    getSubordinateLessons(
      @Param("deadlineId", ParseIntPipe) deadlineId: number,
      @Req() req
    ) {
      return this.service.getSubordinateLessons(deadlineId, req.user);
    }

    // =============================
    // VISIBLE
    // =============================
    @Get("visible")
    getVisible(@Req() req) {
      return this.service.getVisibleLessonPlans(req.user);
    }

    // =============================
    // STATS
    // =============================
    @SkipAuth()
    @Get("stats/monthly")
    getMonthlyStats() {
      return this.service.getMonthlyStats();
    }

    // =============================
    // HISTORY
    // =============================
    @Get("history")
    getHistory(@Req() req, @Query("page") page = 1, @Query("limit") limit = 8) {
      return this.service.getSubmissionHistory(req.user, +page, +limit);
    }

    // =============================
    // DASHBOARD
    // =============================
    @Get("dashboard/recent-lu-doan")
    getDashboardRecent() {
      // return this.service.getDashboardRecentForLuDoan({ limit: 10 });
      return this.service.getDashboardRecentForLuDoan();
    }

    // =============================
    // UN-SUBMITTED
    // =============================
    @Get("unsubmitted")
    @Roles("ADMIN")
    getUnsubmitted() {
      return this.service.getUnsubmittedUnits();
    }

    // =============================
    // REMOVE
    // =============================
    @Delete("group/:groupId")
  removeGroup(
    @Param("groupId") groupId: number,
    @Req() req
  ) {
    return this.service.removeGroup(groupId, req.user);
  }


    // =============================
    // SEARCH GROUPS
    // =============================
    @Get("search-groups")
    searchGroups(@Query() q) {
      return this.service.searchGroups(q);
    }
    @UseGuards(JwtAuthGuard, ForceChangePasswordGuard)
    @Get("download-group/:groupId")
    async downloadGroupZip(
      @Param("groupId") groupId: number,
      @Res() res: Response
    ) {
      return this.service.downloadGroupZip(groupId, res);
    }

    @Public()
    @Get("downloadSingle/:id")
    async downloadSingle(
      @Param("groupId", ParseIntPipe) id: number,
      @Res() res: Response
    ) {
      
      await this.service.downloadSingleZip(id, res);
    }

  }
