import { Controller, Get, Param, Patch, Req, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "src/auth/Guard/jwt-auth.guard";
import { NotificationsService } from "./notification.service";

@UseGuards(JwtAuthGuard)
@Controller("notifications")
export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}

  @Get()
  getMy(@Req() req) {
    return this.service.getByUser(req.user.id);
  }

  @Get("unread/count")
  countUnread(@Req() req) {
    return this.service.countUnread(req.user.id);
  }

  @Patch(":id/read")
  markRead(@Param("id") id: number, @Req() req) {
    return this.service.markRead(+id, req.user.id);
  }

  @Patch("read-all")
  readAll(@Req() req) {
    return this.service.readAll(req.user.id);
  }
}
