import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApprovalLog } from './approval-log.entity';
import { ApprovalLogsService } from './approval-logs.service';
import { ApprovalLogsController } from './approval-logs.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ApprovalLog])],
  controllers: [ApprovalLogsController],
  providers: [ApprovalLogsService],
  exports: [ApprovalLogsService], // export để module khác (vd: LessonPlanApprovalService) gọi create() ghi log
})
export class ApprovalLogsModule {}