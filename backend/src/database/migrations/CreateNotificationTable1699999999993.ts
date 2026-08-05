import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from "typeorm";
export class CreateNotificationTable1699999999993 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.query(`
          CREATE TABLE notification (
            id INT IDENTITY PRIMARY KEY,
            title NVARCHAR(255) NOT NULL,
            content NVARCHAR(MAX) NOT NULL,
            isRead BIT DEFAULT 0,
            refType NVARCHAR(50) NULL,
            refId INT NULL,
            createdAt DATETIME2 DEFAULT GETDATE(),
            userId INT NULL,
            CONSTRAINT FK_notification_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
          )
        `);
    }
  
    public async down(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.query(`DROP TABLE notification`);
    }
  }