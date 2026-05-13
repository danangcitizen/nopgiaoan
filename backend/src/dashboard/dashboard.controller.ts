import { Controller, Get, Query, Req } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { Public } from '../auth/decorators/public.decorator';

@Controller('dashboard')
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Get('summary')
  getSummary() {
    return this.dashboardService.getSummary();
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

  @Get('week-deadlines')
  getWeekDeadlines() {
    return this.dashboardService.getWeekDeadlines();
  }

  @Get('recent-lessons')
  getRecentLessons(@Query('limit') limit = 10) {
    return this.dashboardService.getRecentGroups(Number(limit));
  }
  


  @Get('notifications')
  getNotifications() {
    return this.dashboardService.getNotifications();
  }
}
