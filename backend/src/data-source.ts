import "reflect-metadata";
import { DataSource } from "typeorm";
import { config } from "dotenv";

import { User } from "./users/user.entity";
import { Unit } from "./units/unit.entity";
import { LessonPlan } from "./lesson-plans/lesson-plan.entity";
import { Deadline } from "./deadlines/deadline.entity";
import { Notification } from "./notification/notification.entity";
import { DigitalSignature } from "src/digital-signatures/digital-signature.entity";

config();

export const AppDataSource = new DataSource({
  type: "mssql",

  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),

  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,

  entities: [User, Unit, LessonPlan, Deadline, Notification, DigitalSignature],

  migrations: ["src/migrations/*.ts"],

  synchronize: false,
  logging: ["query", "error"],

  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
});
