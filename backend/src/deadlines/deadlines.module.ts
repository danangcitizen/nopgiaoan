// src/deadlines/deadlines.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Deadline } from './deadline.entity';
import { DeadlinesService } from './deadlines.service';
import { DeadlinesController } from './deadlines.controller';
import { LessonPlan } from 'src/lesson-plans/lesson-plan.entity';
import { UnitsModule } from 'src/units/units.module';
import { UsersModule } from 'src/users/users.module';
import { NotificationsModule } from 'src/notification/notifications.module';

@Module({
  imports: [TypeOrmModule.forFeature([Deadline, LessonPlan]),UnitsModule,UsersModule,NotificationsModule],
  providers: [DeadlinesService,],
  controllers: [DeadlinesController],
  exports: [DeadlinesService],
})
export class DeadlinesModule {}
