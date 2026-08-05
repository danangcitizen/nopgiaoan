import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from "typeorm";

export class CreateUsersTable1699999999991 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.query(`
          CREATE TABLE users (
            id INT IDENTITY PRIMARY KEY,
            username NVARCHAR(100) NOT NULL,
            fullName NVARCHAR(100) NULL,
            position NVARCHAR(100) NULL,
            password NVARCHAR(255) NOT NULL,
            role NVARCHAR(50) NOT NULL,
            rank NVARCHAR(50) NULL,
            refreshToken NVARCHAR(MAX) NULL,
            lastLoginAt DATETIME2 NULL,
            lastLoginIp NVARCHAR(255) NULL,
            lastPasswordChangeAt DATETIME2 NULL,
            unitId INT NOT NULL,
            forceChangePassword BIT DEFAULT 0,
            lastActiveAt DATETIME2 NULL,
            CONSTRAINT FK_users_unit FOREIGN KEY (unitId) REFERENCES units(id)
          )
        `);
    }
  
    public async down(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.query(`DROP TABLE users`);
    }
  }