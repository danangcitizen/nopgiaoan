import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Notification } from "./notification.entity"; // 🔥 BẮT BUỘC
import { User } from "../users/user.entity";           // 🔥 nếu có dùng User

import { NotificationsService } from "./notification.service";
import { NotificationsController } from "./notifications.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([Notification, User]),
  ],
  providers: [NotificationsService],
  controllers: [NotificationsController],
  exports: [NotificationsService], // 🔥 BẮT BUỘC
})
export class NotificationsModule {}
