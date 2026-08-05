import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from "typeorm";
export class CreateApprovalLogs1699999999994 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.query(`
              CREATE TABLE approval_logs (
                  id INT IDENTITY PRIMARY KEY,
                  lessonPlanId INT NOT NULL,
                  approverId INT NOT NULL,
                  approverInfo NVARCHAR(255) NOT NULL,
                  action NVARCHAR(50) NOT NULL,
                  note NVARCHAR(MAX) NULL,
                  createdAt DATETIME2 DEFAULT GETDATE()
              )
          `);
    }
  
    public async down(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.query(`DROP TABLE approval_logs`);
    }
  }