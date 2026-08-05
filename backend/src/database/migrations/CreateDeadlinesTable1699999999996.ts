import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from "typeorm";
export class CreateDeadlinesTable1699999999996 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.query(`
          CREATE TABLE deadlines (
            id INT IDENTITY PRIMARY KEY,
            week INT NOT NULL,
            month INT NOT NULL,
            year INT NOT NULL,
            dueDate DATETIME2 NOT NULL,
            appliesToAll BIT DEFAULT 1,
            unitId INT NULL,
            requiredCount INT DEFAULT 1,
            assignedBy NVARCHAR(50) NULL,
            assignedByUnitId INT NULL,
            createdById INT NOT NULL,
            title NVARCHAR(255) NULL
          )
        `);
    }
  
    public async down(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.query(`DROP TABLE deadlines`);
    }
  }