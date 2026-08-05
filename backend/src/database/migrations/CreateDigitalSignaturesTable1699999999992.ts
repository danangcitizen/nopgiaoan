import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from "typeorm";
export class CreateDigitalSignaturesTable1699999999992 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.query(`
          CREATE TABLE digital_signatures (
            id INT IDENTITY PRIMARY KEY,
            userId INT NOT NULL,
            imagePath NVARCHAR(255) NOT NULL,
            pinHash NVARCHAR(255) NULL,
            mustChangePin BIT DEFAULT 1,
            createdAt DATETIME2 DEFAULT GETDATE(),
            updatedAt DATETIME2 DEFAULT GETDATE(),
            deletedAt DATETIME2 NULL,
            CONSTRAINT FK_digital_signatures_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
          )
        `);
    }
  
    public async down(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.query(`DROP TABLE digital_signatures`);
    }
  }