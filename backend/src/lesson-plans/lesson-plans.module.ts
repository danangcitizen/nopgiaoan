import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { LessonPlan } from "./lesson-plan.entity";
import { LessonPlansService } from "./lesson-plans.service";
import { Deadline } from "src/deadlines/deadline.entity"; // 👈 THÊM DÒNG NÀY
import { LessonPlansController } from "./lesson-plans.controller";
import { DeadlinesModule } from "src/deadlines/deadlines.module";
import { DashboardModule } from "src/dashboard/dashboard.module";
import { UnitsModule } from "src/units/units.module";
import { DigitalSignature } from "src/digital-signatures/digital-signature.entity";
import { ApprovalLogsModule } from "src/approval-logs/approval-logs.module";
import { User } from "../users/user.entity"; // 🎯 1. Import Entity User vào đây
import { NotificationsModule } from "src/notification/notifications.module";
import { DigitalSignaturesModule } from "src/digital-signatures/digital-signature.module";
import { AuditLog } from "src/audit-logs/AuditLog.entity";
import { NonRepudiationModule } from "src/non-repudiation/non-repudiation.module";
import { UsersModule } from "src/users/users.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([LessonPlan, Deadline, DigitalSignature, User, AuditLog, ApprovalLogsModule]),
    DeadlinesModule, // ✔ cần cho DeadlinesService
    DashboardModule,
    UnitsModule,
    ApprovalLogsModule,
    NotificationsModule,
    DigitalSignaturesModule,
    NonRepudiationModule,
    DeadlinesModule,
    UsersModule,
  ],
  providers: [LessonPlansService],
  controllers: [LessonPlansController],
  exports: [LessonPlansService],
})
export class LessonPlansModule {}
