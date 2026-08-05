import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from "typeorm";
export class CreateLessonPlans1750000000001 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.createTable(
        new Table({
          name: "lesson_plans",
          columns: [
            {
              name: "id",
              type: "int",
              isPrimary: true,
              isGenerated: true,
              generationStrategy: "increment",
            },
            {
              name: "title",
              type: "nvarchar",
              length: "255",
            },
            {
              name: "fileName",
              type: "nvarchar",
              length: "255",
            },
            {
              name: "filePath",
              type: "nvarchar",
              length: "255",
            },
            {
              name: "week",
              type: "int",
              isNullable: true,
            },
            {
              name: "month",
              type: "int",
            },
            {
              name: "year",
              type: "int",
            },
            {
              name: "status",
              type: "nvarchar",
              length: "20",
              default: "'CHUA_KY'",
            },
            {
              name: "unitId",
              type: "int",
              isNullable: true,
            },
            {
              name: "submittedById",
              type: "int",
              isNullable: true,
            },
            {
              name: "submittedAt",
              type: "datetime2",
              precision: 6,
              default: "SYSDATETIME()",
            },
            {
              name: "deadlineId",
              type: "int",
              isNullable: true,
            },
            {
              name: "groupId",
              type: "int",
              isNullable: true,
            },
            {
              name: "isValid",
              type: "nvarchar",
              length: "30",
              default: "'VALID'",
            },
            {
              name: "requiredCount",
              type: "int",
              default: "1",
            },
            {
              name: "type",
              type: "nvarchar",
              length: "20",
              default: "'SUBMISSION'",
            },
            {
              name: "approvedById",
              type: "int",
              isNullable: true,
            },
            {
              name: "approvedAt",
              type: "datetime2",
              isNullable: true,
            },
            {
              name: "fileHash",
              type: "nvarchar",
              length: "64",
              isNullable: true,
            },
            {
              name: "signerInfo",
              type: "nvarchar",
              length: "MAX",
              isNullable: true,
            },
            {
              name: "submitterInfo",
              type: "nvarchar",
              length: "MAX",
              isNullable: true,
            },
          ],
        }),
        true
      );
  
      // Foreign Keys
      await queryRunner.createForeignKeys("lesson_plans", [
        new TableForeignKey({
          columnNames: ["unitId"],
          referencedTableName: "units",
          referencedColumnNames: ["id"],
          onDelete: "NO ACTION",
        }),
        new TableForeignKey({
          columnNames: ["submittedById"],
          referencedTableName: "users",
          referencedColumnNames: ["id"],
          onDelete: "NO ACTION",
        }),
        new TableForeignKey({
          columnNames: ["deadlineId"],
          referencedTableName: "deadlines",
          referencedColumnNames: ["id"],
          onDelete: "SET NULL",
        }),
        new TableForeignKey({
          columnNames: ["approvedById"],
          referencedTableName: "users",
          referencedColumnNames: ["id"],
          onDelete: "SET NULL",
        }),
      ]);
  
      // Indexes
      await queryRunner.createIndices("lesson_plans", [
        new TableIndex({
          name: "IDX_LESSONPLAN_UNIT",
          columnNames: ["unitId"],
        }),
        new TableIndex({
          name: "IDX_LESSONPLAN_SUBMITTED_BY",
          columnNames: ["submittedById"],
        }),
        new TableIndex({
          name: "IDX_LESSONPLAN_DEADLINE",
          columnNames: ["deadlineId"],
        }),
        new TableIndex({
          name: "IDX_LESSONPLAN_GROUP",
          columnNames: ["groupId"],
        }),
        new TableIndex({
          name: "IDX_LESSONPLAN_YEAR_MONTH",
          columnNames: ["year", "month"],
        }),
        new TableIndex({
          name: "IDX_LESSONPLAN_YEAR_MONTH_WEEK",
          columnNames: ["year", "month", "week"],
        }),
        new TableIndex({
          name: "IDX_LESSONPLAN_UNIT_PERIOD",
          columnNames: ["unitId", "year", "month", "type"],
        }),
      ]);
    }
  
    public async down(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.dropTable("lesson_plans", true);
    }
  }