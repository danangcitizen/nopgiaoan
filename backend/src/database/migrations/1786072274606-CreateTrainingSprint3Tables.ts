import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTrainingSprint3Tables1786072274606 implements MigrationInterface {
    name = 'CreateTrainingSprint3Tables1786072274606'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "deadlines" ("id" int NOT NULL IDENTITY(1,1), "week" int NOT NULL, "month" int NOT NULL, "year" int NOT NULL, "dueDate" datetime2 NOT NULL, "appliesToAll" bit NOT NULL CONSTRAINT "DF_34a5a92f7b894a1eede0e24f450" DEFAULT 1, "unitId" int, "requiredCount" int NOT NULL CONSTRAINT "DF_da88b39096deaf14e7700f1c4de" DEFAULT 1, "assignedBy" nvarchar(50), "assignedByUnitId" int, "createdById" int NOT NULL, "title" nvarchar(255), CONSTRAINT "PK_a9b8551c028a78298641a8e3470" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "lesson_plans" ("id" int NOT NULL IDENTITY(1,1), "title" nvarchar(255) NOT NULL, "fileName" nvarchar(255) NOT NULL, "filePath" nvarchar(255) NOT NULL, "week" int, "month" int NOT NULL, "year" int NOT NULL, "status" nvarchar(20) NOT NULL CONSTRAINT "DF_677c3a22d91681ef9944760b431" DEFAULT 'CHUA_KY', "unitId" int, "submittedById" int, "submittedAt" datetime2(6) NOT NULL CONSTRAINT "DF_cb919ba02c62d9ab14e699d4da3" DEFAULT SYSDATETIME(), "deadlineId" int, "groupId" int, "isValid" nvarchar(30) NOT NULL CONSTRAINT "DF_f4526e4d5802c9986170698623f" DEFAULT 'VALID', "requiredCount" int NOT NULL CONSTRAINT "DF_f49e6c85de0859cdf5c4336a263" DEFAULT 1, "type" nvarchar(20) NOT NULL CONSTRAINT "DF_e4aa636898b344976501cca59ca" DEFAULT 'SUBMISSION', "approvedById" int, "approvedAt" datetime2, "fileHash" nvarchar(64), "signerInfo" nvarchar(MAX), "submitterInfo" nvarchar(MAX), "pdfFileName" nvarchar(255), "pdfFilePath" nvarchar(255), "pdfGeneratedAt" datetime2, "originalFileHash" nvarchar(64), "pdfFileHash" nvarchar(64), CONSTRAINT "PK_222a2fa651e69879403cfe6c3c9" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_LESSONPLAN_UNIT_PERIOD" ON "lesson_plans" ("unitId", "year", "month", "type") `);
        await queryRunner.query(`CREATE INDEX "IDX_LESSONPLAN_YEAR_MONTH_WEEK" ON "lesson_plans" ("year", "month", "week") `);
        await queryRunner.query(`CREATE INDEX "IDX_LESSONPLAN_YEAR_MONTH" ON "lesson_plans" ("year", "month") `);
        await queryRunner.query(`CREATE INDEX "IDX_LESSONPLAN_GROUP" ON "lesson_plans" ("groupId") `);
        await queryRunner.query(`CREATE INDEX "IDX_LESSONPLAN_DEADLINE" ON "lesson_plans" ("deadlineId") `);
        await queryRunner.query(`CREATE INDEX "IDX_LESSONPLAN_SUBMITTED_BY" ON "lesson_plans" ("submittedById") `);
        await queryRunner.query(`CREATE INDEX "IDX_LESSONPLAN_UNIT" ON "lesson_plans" ("unitId") `);
        await queryRunner.query(`CREATE TABLE "units" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(150) NOT NULL, "type" nvarchar(50) CONSTRAINT CHK_0b575683ca4f9dd144d1e706e0_ENUM CHECK(type IN ('LU_DOAN','TIEU_DOAN','DAI_DOI','TRUNG_DOI','LU_DOAN_C_UY','TIEU_DOAN_CTV','DAI_DOI_CTV')) NOT NULL, "parentId" int, CONSTRAINT "PK_5a8f2f064919b587d93936cb223" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "notification" ("id" int NOT NULL IDENTITY(1,1), "title" nvarchar(255) NOT NULL, "content" nvarchar(MAX) NOT NULL, "isRead" bit NOT NULL CONSTRAINT "DF_080ab397c379af09b9d2169e5bd" DEFAULT 0, "refType" nvarchar(50), "refId" int, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_b11a5e627c41d4dc3170f1d3703" DEFAULT GETDATE(), "userId" int, CONSTRAINT "PK_705b6c7cdf9b2c2ff7ac7872cb7" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "digital_signatures" ("id" int NOT NULL IDENTITY(1,1), "userId" int NOT NULL, "imagePath" nvarchar(255) NOT NULL, "pinHash" nvarchar(255), "mustChangePin" bit NOT NULL CONSTRAINT "DF_774dc2a0c5a61fb064d2fb0e03f" DEFAULT 1, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_b04e59f01d00e3fc4066e886872" DEFAULT GETDATE(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_0cd7cc9d91308237a08c9c783b5" DEFAULT GETDATE(), "deletedAt" datetime2, CONSTRAINT "PK_11dff7aef9846ed49b2134b0869" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "training_objects" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(100) NOT NULL, "description" nvarchar(500), "isActive" bit NOT NULL CONSTRAINT "DF_e795c4c1bd5368fda3a006d9883" DEFAULT 1, CONSTRAINT "PK_55e13535cb6f2f4c26f79c13d83" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "lesson_categories" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(100) NOT NULL, "description" nvarchar(500), "isActive" bit NOT NULL CONSTRAINT "DF_ce314d962bbd44812a52ad4bd52" DEFAULT 1, CONSTRAINT "PK_c4f54b1685c8e078e4abc6f17c9" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "training_materials" ("materialId" int NOT NULL IDENTITY(1,1), "title" nvarchar(255) NOT NULL, "description" nvarchar(255), "fileName" nvarchar(255) NOT NULL, "filePath" nvarchar(255) NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_96eef245883523b739d19c80956" DEFAULT getdate(), "createdBy" int, CONSTRAINT "PK_a4b57480b33bb0b711dd0e5f5bd" PRIMARY KEY ("materialId"))`);
        await queryRunner.query(`CREATE TABLE "lesson_plan_materials" ("id" int NOT NULL IDENTITY(1,1), "lessonId" int NOT NULL, "materialId" int NOT NULL, "sortOrder" int NOT NULL CONSTRAINT "DF_3ca0bbcbe7221c40e1c1c4ff84f" DEFAULT 1, CONSTRAINT "PK_f3dadfecfcabf79930dc49049db" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "lesson_plan_files" ("id" int NOT NULL IDENTITY(1,1), "lessonId" int NOT NULL, "originalFileName" nvarchar(255) NOT NULL, "docxPath" nvarchar(255) NOT NULL, "pdfPath" nvarchar(255), CONSTRAINT "PK_dd4c9fafdb853ce64bbfad92d50" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "training_lessons" ("id" int NOT NULL IDENTITY(1,1), "code" nvarchar(50) NOT NULL, "name" nvarchar(255) NOT NULL, "trainingObjectId" int NOT NULL, "categoryId" int NOT NULL, "period" int NOT NULL CONSTRAINT "DF_74c7e204765303c8d5b69ea6302" DEFAULT 1, "content" nvarchar(1000), CONSTRAINT "PK_77ee4d25f2d0df7a3d66a873aa5" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "training_locations" ("id" int NOT NULL IDENTITY(1,1), "name" nvarchar(255) NOT NULL, "description" nvarchar(500), "isActive" bit NOT NULL CONSTRAINT "DF_664adb7fe9b4b0fb565a5e19882" DEFAULT 1, CONSTRAINT "PK_c46d7ff08dc545d66f3ab057efe" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "training-schedules" ("id" int NOT NULL IDENTITY(1,1), "lessonId" int NOT NULL, "locationId" int NOT NULL, "unitId" int NOT NULL, "trainingDate" date NOT NULL, "startTime" time NOT NULL, "endTime" time NOT NULL, "note" nvarchar(500), "isActive" bit NOT NULL CONSTRAINT "DF_2569c255c2aa014d2e1ec1c54b2" DEFAULT 1, CONSTRAINT "PK_676623410dc054a4e7f05a10dbf" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "training_plan_import_details" ("id" int NOT NULL IDENTITY(1,1), "importId" int NOT NULL, "rowNumber" int NOT NULL, "trainingDate" date, "lessonName" nvarchar(500), "trainingObjectName" nvarchar(200), "locationName" nvarchar(200), "unitName" nvarchar(200), "instructor" nvarchar(100), "startTime" time, "endTime" time, "duration" decimal(5,2), "rawData" nvarchar(MAX), "errorMessage" nvarchar(1000), "parseStatus" varchar(20) NOT NULL CONSTRAINT "DF_a1ee1c35c6189e60f67d97c4e87" DEFAULT 'PENDING', "scheduleId" int, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_3fc6af71215c94a123565734304" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_ef35883cd86dd66b232bb56a01d" DEFAULT getdate(), "responsibleLevel" nvarchar(100), "equipment" nvarchar(MAX), "isConfirmed" bit NOT NULL CONSTRAINT "DF_be2c590455db8779e55bdbc1e91" DEFAULT 0, "lessonMatchStatus" varchar(20), "lessonMatchedAt" datetime, CONSTRAINT "PK_c779c9524988c6e010a2224b3e0" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_df642341670272310b8f7a2ee7" ON "training_plan_import_details" ("importId") `);
        await queryRunner.query(`CREATE INDEX "IDX_8ca31c2efc563be0b0f0cb755b" ON "training_plan_import_details" ("trainingDate") `);
        await queryRunner.query(`CREATE TABLE "training_plan_imports" ("id" int NOT NULL IDENTITY(1,1), "originalFileName" nvarchar(255) NOT NULL, "storedFileName" nvarchar(255) NOT NULL, "filePath" nvarchar(500) NOT NULL, "fileExtension" nvarchar(10) NOT NULL, "fileHash" nvarchar(64) NOT NULL, "status" varchar(20) NOT NULL CONSTRAINT "DF_4e64c7269de7650d232b0f799ca" DEFAULT 'PENDING', "totalRows" int NOT NULL CONSTRAINT "DF_e87c410e3e18e942b426a492a76" DEFAULT 0, "successRows" int NOT NULL CONSTRAINT "DF_4fe1f25d7ace7d6812d1214d8f0" DEFAULT 0, "errorRows" int NOT NULL CONSTRAINT "DF_8233480b8e5adcd043dea3de16e" DEFAULT 0, "remark" nvarchar(500), "createdById" int NOT NULL, "createdAt" datetime2 NOT NULL CONSTRAINT "DF_df45e7226399e2af349105d02d3" DEFAULT getdate(), "updatedAt" datetime2 NOT NULL CONSTRAINT "DF_78822d66474dc5a6e1ea5e75363" DEFAULT getdate(), "processedAt" datetime, "errorMessage" nvarchar(1000), CONSTRAINT "PK_7b8c4d58760b3a37a28ac5572a2" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_4e64c7269de7650d232b0f799c" ON "training_plan_imports" ("status") `);
        await queryRunner.query(`CREATE INDEX "IDX_df45e7226399e2af349105d02d" ON "training_plan_imports" ("createdAt") `);
        await queryRunner.query(`CREATE TABLE "users" ("id" int NOT NULL IDENTITY(1,1), "username" nvarchar(100) NOT NULL, "fullName" nvarchar(100), "position" nvarchar(100), "password" nvarchar(255) NOT NULL, "role" nvarchar(50) NOT NULL, "rank" nvarchar(50), "refreshToken" nvarchar(MAX), "lastLoginAt" datetime2, "lastLoginIp" nvarchar(255), "lastPasswordChangeAt" datetime2, "unitId" int NOT NULL, "forceChangePassword" bit NOT NULL CONSTRAINT "DF_d691679c5f6a49a2de5fb181127" DEFAULT 0, "lastActiveAt" datetime2, CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "deadlines" ADD CONSTRAINT "FK_d217b3da01ff00913e9e98def6a" FOREIGN KEY ("unitId") REFERENCES "units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "deadlines" ADD CONSTRAINT "FK_dce199c50f89108a1d5d8d4f2c5" FOREIGN KEY ("assignedByUnitId") REFERENCES "units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "deadlines" ADD CONSTRAINT "FK_f82c851c8f8812367f330d17a1b" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "lesson_plans" ADD CONSTRAINT "FK_227ad9d4806ac870c61bf73bfa6" FOREIGN KEY ("unitId") REFERENCES "units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "lesson_plans" ADD CONSTRAINT "FK_792d83a067850ad69604d6f011d" FOREIGN KEY ("submittedById") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "lesson_plans" ADD CONSTRAINT "FK_d393451f22ab3b1877df00970d0" FOREIGN KEY ("deadlineId") REFERENCES "deadlines"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "units" ADD CONSTRAINT "FK_0c1849ff3dbee5cc0bcc6c984af" FOREIGN KEY ("parentId") REFERENCES "units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "notification" ADD CONSTRAINT "FK_1ced25315eb974b73391fb1c81b" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "digital_signatures" ADD CONSTRAINT "FK_fda9661a44dca0e61b72fb4680a" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "lesson_plan_materials" ADD CONSTRAINT "FK_c9e058a0cd85d0a4dcdbc58dbb0" FOREIGN KEY ("lessonId") REFERENCES "training_lessons"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "lesson_plan_materials" ADD CONSTRAINT "FK_9f0a9c253b825b6ccbfe56470cd" FOREIGN KEY ("materialId") REFERENCES "training_materials"("materialId") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "lesson_plan_files" ADD CONSTRAINT "FK_b1af5bc09550766a2048694a252" FOREIGN KEY ("lessonId") REFERENCES "training_lessons"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "training_lessons" ADD CONSTRAINT "FK_80c7fedb061ea40a68c485d2a0a" FOREIGN KEY ("trainingObjectId") REFERENCES "training_objects"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "training_lessons" ADD CONSTRAINT "FK_a5e6a77c8afa6bc142c0332a781" FOREIGN KEY ("categoryId") REFERENCES "lesson_categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "training-schedules" ADD CONSTRAINT "FK_6d8d4da02f0c9eac6ad2edd55d0" FOREIGN KEY ("lessonId") REFERENCES "training_lessons"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "training-schedules" ADD CONSTRAINT "FK_6d200afe345f967861f3618e36c" FOREIGN KEY ("locationId") REFERENCES "training_locations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "training-schedules" ADD CONSTRAINT "FK_ddf7aa6c948da4b8b2f909c4fad" FOREIGN KEY ("unitId") REFERENCES "units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "training_plan_import_details" ADD CONSTRAINT "FK_df642341670272310b8f7a2ee77" FOREIGN KEY ("importId") REFERENCES "training_plan_imports"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "training_plan_import_details" ADD CONSTRAINT "FK_2641365c3030ebbd00fcfea31d3" FOREIGN KEY ("scheduleId") REFERENCES "training-schedules"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "training_plan_imports" ADD CONSTRAINT "FK_d2466657cf361a23d9dfab4a52b" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "FK_573707d34e5b3252f03b728b3f5" FOREIGN KEY ("unitId") REFERENCES "units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "FK_573707d34e5b3252f03b728b3f5"`);
        await queryRunner.query(`ALTER TABLE "training_plan_imports" DROP CONSTRAINT "FK_d2466657cf361a23d9dfab4a52b"`);
        await queryRunner.query(`ALTER TABLE "training_plan_import_details" DROP CONSTRAINT "FK_2641365c3030ebbd00fcfea31d3"`);
        await queryRunner.query(`ALTER TABLE "training_plan_import_details" DROP CONSTRAINT "FK_df642341670272310b8f7a2ee77"`);
        await queryRunner.query(`ALTER TABLE "training-schedules" DROP CONSTRAINT "FK_ddf7aa6c948da4b8b2f909c4fad"`);
        await queryRunner.query(`ALTER TABLE "training-schedules" DROP CONSTRAINT "FK_6d200afe345f967861f3618e36c"`);
        await queryRunner.query(`ALTER TABLE "training-schedules" DROP CONSTRAINT "FK_6d8d4da02f0c9eac6ad2edd55d0"`);
        await queryRunner.query(`ALTER TABLE "training_lessons" DROP CONSTRAINT "FK_a5e6a77c8afa6bc142c0332a781"`);
        await queryRunner.query(`ALTER TABLE "training_lessons" DROP CONSTRAINT "FK_80c7fedb061ea40a68c485d2a0a"`);
        await queryRunner.query(`ALTER TABLE "lesson_plan_files" DROP CONSTRAINT "FK_b1af5bc09550766a2048694a252"`);
        await queryRunner.query(`ALTER TABLE "lesson_plan_materials" DROP CONSTRAINT "FK_9f0a9c253b825b6ccbfe56470cd"`);
        await queryRunner.query(`ALTER TABLE "lesson_plan_materials" DROP CONSTRAINT "FK_c9e058a0cd85d0a4dcdbc58dbb0"`);
        await queryRunner.query(`ALTER TABLE "digital_signatures" DROP CONSTRAINT "FK_fda9661a44dca0e61b72fb4680a"`);
        await queryRunner.query(`ALTER TABLE "notification" DROP CONSTRAINT "FK_1ced25315eb974b73391fb1c81b"`);
        await queryRunner.query(`ALTER TABLE "units" DROP CONSTRAINT "FK_0c1849ff3dbee5cc0bcc6c984af"`);
        await queryRunner.query(`ALTER TABLE "lesson_plans" DROP CONSTRAINT "FK_d393451f22ab3b1877df00970d0"`);
        await queryRunner.query(`ALTER TABLE "lesson_plans" DROP CONSTRAINT "FK_792d83a067850ad69604d6f011d"`);
        await queryRunner.query(`ALTER TABLE "lesson_plans" DROP CONSTRAINT "FK_227ad9d4806ac870c61bf73bfa6"`);
        await queryRunner.query(`ALTER TABLE "deadlines" DROP CONSTRAINT "FK_f82c851c8f8812367f330d17a1b"`);
        await queryRunner.query(`ALTER TABLE "deadlines" DROP CONSTRAINT "FK_dce199c50f89108a1d5d8d4f2c5"`);
        await queryRunner.query(`ALTER TABLE "deadlines" DROP CONSTRAINT "FK_d217b3da01ff00913e9e98def6a"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP INDEX "IDX_df45e7226399e2af349105d02d" ON "training_plan_imports"`);
        await queryRunner.query(`DROP INDEX "IDX_4e64c7269de7650d232b0f799c" ON "training_plan_imports"`);
        await queryRunner.query(`DROP TABLE "training_plan_imports"`);
        await queryRunner.query(`DROP INDEX "IDX_8ca31c2efc563be0b0f0cb755b" ON "training_plan_import_details"`);
        await queryRunner.query(`DROP INDEX "IDX_df642341670272310b8f7a2ee7" ON "training_plan_import_details"`);
        await queryRunner.query(`DROP TABLE "training_plan_import_details"`);
        await queryRunner.query(`DROP TABLE "training-schedules"`);
        await queryRunner.query(`DROP TABLE "training_locations"`);
        await queryRunner.query(`DROP TABLE "training_lessons"`);
        await queryRunner.query(`DROP TABLE "lesson_plan_files"`);
        await queryRunner.query(`DROP TABLE "lesson_plan_materials"`);
        await queryRunner.query(`DROP TABLE "training_materials"`);
        await queryRunner.query(`DROP TABLE "lesson_categories"`);
        await queryRunner.query(`DROP TABLE "training_objects"`);
        await queryRunner.query(`DROP TABLE "digital_signatures"`);
        await queryRunner.query(`DROP TABLE "notification"`);
        await queryRunner.query(`DROP TABLE "units"`);
        await queryRunner.query(`DROP INDEX "IDX_LESSONPLAN_UNIT" ON "lesson_plans"`);
        await queryRunner.query(`DROP INDEX "IDX_LESSONPLAN_SUBMITTED_BY" ON "lesson_plans"`);
        await queryRunner.query(`DROP INDEX "IDX_LESSONPLAN_DEADLINE" ON "lesson_plans"`);
        await queryRunner.query(`DROP INDEX "IDX_LESSONPLAN_GROUP" ON "lesson_plans"`);
        await queryRunner.query(`DROP INDEX "IDX_LESSONPLAN_YEAR_MONTH" ON "lesson_plans"`);
        await queryRunner.query(`DROP INDEX "IDX_LESSONPLAN_YEAR_MONTH_WEEK" ON "lesson_plans"`);
        await queryRunner.query(`DROP INDEX "IDX_LESSONPLAN_UNIT_PERIOD" ON "lesson_plans"`);
        await queryRunner.query(`DROP TABLE "lesson_plans"`);
        await queryRunner.query(`DROP TABLE "deadlines"`);
    }

}
