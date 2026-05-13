import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTitleToDeadline1765628137536 implements MigrationInterface {
  name = 'AddTitleToDeadline1765628137536';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Thêm title vào deadlines
    await queryRunner.query(`
      ALTER TABLE deadlines
      ADD COLUMN title VARCHAR(255) NULL
    `);

    // Xóa title khỏi lesson_plans
    await queryRunner.query(`
      ALTER TABLE lesson_plans
      DROP COLUMN title
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Rollback: thêm lại title vào lesson_plans
    await queryRunner.query(`
      ALTER TABLE lesson_plans
      ADD COLUMN title VARCHAR(255) NULL
    `);

    // Rollback: xóa title khỏi deadlines
    await queryRunner.query(`
      ALTER TABLE deadlines
      DROP COLUMN title
    `);
  }
}
