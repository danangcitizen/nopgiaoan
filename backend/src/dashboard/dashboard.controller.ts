import { Controller, Get, Query, Req, UseGuards } from "@nestjs/common";
import { DashboardService } from "./dashboard.service";
import { Public } from "../auth/decorators/public.decorator";
import { JwtAuthGuard } from "src/auth/Guard/jwt-auth.guard";
import { GetLessonStatsDto } from "src/lesson-plans/dto/create-lesson-plan.dto";
import { UnitStat } from "./types/unit-stat";


@Controller("dashboard")
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Get("summary")
  getSummary() {
    return this.dashboardService.getSummary();
  }

  @UseGuards(JwtAuthGuard)
  @Get("stats")
  getStats(@Query() dto: GetLessonStatsDto, @Req() req) {
    return this.dashboardService.getStats(dto, req.user);
  }

  @Get("progress/detail")
  getProgressDetail(@Req() req) {
    return this.dashboardService.getUnitProgress(req.user.unitId);
  }
  // dashboard.controller.ts
  @Get("submitted-count/month")
  getSubmittedCountThisMonth(@Req() req) {
    return this.dashboardService.getSubmittedCountThisMonth(req.user);
  }

  @Get("week-deadlines")
  getWeekDeadlines() {
    return this.dashboardService.getWeekDeadlines();
  }

  @Get("recent-lessons")
  getRecentLessons(@Query("limit") limit = 10) {
    return this.dashboardService.getRecentGroups(Number(limit));
  }

  @Get("notifications")
  getNotifications() {
    return this.dashboardService.getNotifications();
  }
}
