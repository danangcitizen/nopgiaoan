import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from "typeorm";
export class CreateAccountsTable1699999999995 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.query(`
              CREATE TABLE accounts (
                  id INT IDENTITY PRIMARY KEY,
                  fullName NVARCHAR(255) NOT NULL,
                  rank NVARCHAR(100) NULL,
                  position NVARCHAR(100) NULL,
                  unit NVARCHAR(100) NULL,
                  start_date DATETIME2 NOT NULL,
                  end_date DATETIME2 NULL,
                  is_active BIT DEFAULT 1,
                  created_at DATETIME2 DEFAULT GETDATE(),
                  deleted_at DATETIME2 NULL
              )
          `);
    }
  
    public async down(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.query(`DROP TABLE accounts`);
    }
  }