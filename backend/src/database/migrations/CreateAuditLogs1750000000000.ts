import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from "typeorm";
export class CreateAuditLogs1750000000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.createTable(
        new Table({
          name: "audit_logs",
          columns: [
            {
              name: "id",
              type: "int",
              isPrimary: true,
              isGenerated: true,
              generationStrategy: "increment",
            },
            {
              name: "adminId",
              type: "int",
              isNullable: true,
            },
            {
              name: "targetUserId",
              type: "int",
              isNullable: true,
            },
            {
              name: "description",
              type: "nvarchar",
              length: "MAX",
              isNullable: true,
            },
            {
              name: "userAgent",
              type: "nvarchar",
              length: "MAX",
              isNullable: true,
            },
            {
              name: "createdAt",
              type: "datetime2",
              precision: 6,
            },
            {
              name: "action",
              type: "varchar",
              length: "255",
            },
            {
              name: "ipAddress",
              type: "varchar",
              length: "45",
              isNullable: true,
            },
          ],
          indices: [
            {
              name: "IDX_AUDIT_CREATED_AT",
              columnNames: ["createdAt"],
            },
            {
              name: "IDX_AUDIT_ADMIN_ID",
              columnNames: ["adminId"],
            },
            {
              name: "IDX_AUDIT_TARGET_USER_ID",
              columnNames: ["targetUserId"],
            },
          ],
        }),
        true
      );
    }
  
    public async down(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.dropTable("audit_logs");
    }
  }