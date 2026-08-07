import "reflect-metadata";
import { DataSource } from "typeorm";
import { config } from "dotenv";

import { User } from "./users/user.entity";
import { Unit } from "./units/unit.entity";
import { LessonPlan } from "./lesson-plans/lesson-plan.entity";
import { Deadline } from "./deadlines/deadline.entity";
import { Notification } from "./notification/notification.entity";
import { DigitalSignature } from "src/digital-signatures/digital-signature.entity";
import { LessonPlanMaterial } from "src/training/lesson-plan-materials/lesson-plan-materials.entity";
import { LessonPlanFile } from "src/training/lesson-plan-files/lesson-plan-files.entity";
import { TrainingMaterial } from "src/training/training-materials/training-materials.entity";
import { LessonCategory } from "src/training/lesson-categories/lesson-category.entity";
import { TrainingObject } from "src/training/training-object/training-object.entity";
import { TrainingLesson } from "src/training/training-lessons/training-lessons.entity";
import { TrainingLocation } from "src/training/training-locations/training-locations.entity";
import { TrainingSchedule } from "src/training/training-schedules/training-schedules.entity";
import { TrainingPlanImport } from "src/training/training-plan-import/training-plan-import.entity";
import { TrainingPlanImportDetail } from "src/training/training-plan-import-detail/training-plan-import-detail.entity";

config();
// config({ path: '.env.test' }); // 👈 load riêng file .env.test
export const AppDataSource = new DataSource({
  type: "mssql",

  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),

  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,

  entities: [
    User,
    Unit,
    LessonPlan,
    Deadline,
    Notification,
    DigitalSignature,
    TrainingMaterial,
    LessonCategory,
    TrainingObject,
    TrainingLesson,
    TrainingLocation,
    TrainingSchedule,
    LessonPlanFile,
    LessonPlanMaterial,
    TrainingPlanImport,
    TrainingPlanImportDetail,
  ],

  migrations: ["src/migrations/*.ts"],

  synchronize: false,
  logging: ["query", "error"],

  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
});
