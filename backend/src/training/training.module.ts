import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { LessonCategory } from "src/training/lesson-categories/lesson-category.entity";
import { LessonPlanFile } from "src/training/lesson-plan-files/lesson-plan-files.entity";
import { LessonPlanMaterial } from "src/training/lesson-plan-materials/lesson-plan-materials.entity";
import { TrainingLesson } from "src/training/training-lessons/training-lessons.entity";
import { TrainingLocation } from "src/training/training-locations/training-locations.entity";
import { TrainingMaterial } from "src/training/training-materials/training-materials.entity";
import { TrainingObject } from "src/training/training-object/training-object.entity";
import { TrainingPlanImportDetail } from "src/training/training-plan-import-detail/training-plan-import-detail.entity";
import { TrainingPlanImport } from "src/training/training-plan-import/training-plan-import.entity";
import { TrainingSchedule } from "src/training/training-schedules/training-schedules.entity";
import { TrainingController } from "src/training/training.controller";
import { TrainingService } from "src/training/training.service";

@Module({
  imports: [TypeOrmModule.forFeature([TrainingLesson, TrainingMaterial, TrainingObject, TrainingSchedule, 
    TrainingLocation, LessonCategory, LessonPlanFile, LessonPlanMaterial, TrainingPlanImport, TrainingPlanImportDetail])],
  providers: [TrainingService],
  controllers: [TrainingController],
  exports: [TypeOrmModule],
})
export class TrainingModule {}
