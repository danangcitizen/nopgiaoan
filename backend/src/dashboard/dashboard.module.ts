import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LessonPlan } from '../lesson-plans/lesson-plan.entity';
import { Unit } from '../units/unit.entity';
import { Deadline } from '../deadlines/deadline.entity';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';

@Module({
  imports: [TypeOrmModule.forFeature([LessonPlan, Unit, Deadline])],
  providers: [DashboardService],
  controllers: [DashboardController],
})
export class DashboardModule {}
