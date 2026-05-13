import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LessonPlan } from './lesson-plan.entity';
import { LessonPlansService } from './lesson-plans.service';
import { Deadline } from 'src/deadlines/deadline.entity'; // 👈 THÊM DÒNG NÀY
import { LessonPlansController } from './lesson-plans.controller';
import { DeadlinesModule } from 'src/deadlines/deadlines.module';
import { DashboardModule } from 'src/dashboard/dashboard.module';
import { UnitsModule } from 'src/units/units.module';
import { DigitalSignature } from 'src/digital-signatures/digital-signature.entity';


@Module({
  imports: [TypeOrmModule.forFeature([LessonPlan, Deadline, DigitalSignature]),
  DeadlinesModule,      // ✔ cần cho DeadlinesService
  DashboardModule,  
  UnitsModule,  ],
  providers: [LessonPlansService],
  controllers: [LessonPlansController],
  exports: [LessonPlansService],
})
export class LessonPlansModule {}
