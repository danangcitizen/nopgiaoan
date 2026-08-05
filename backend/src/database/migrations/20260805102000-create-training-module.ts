import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTrainingModule20260805102000
  implements MigrationInterface
{
  name = "CreateTrainingModule20260805102000";

  public async up(queryRunner: QueryRunner): Promise<void> {

    // ============================
    // training_objects
    // ============================
    await queryRunner.query(`
      CREATE TABLE training_objects (
        id INT IDENTITY(1,1) PRIMARY KEY,
        code NVARCHAR(50) NOT NULL,
        name NVARCHAR(255) NOT NULL,
        description NVARCHAR(MAX) NULL,
        is_active BIT NOT NULL DEFAULT 1,

        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),

        CONSTRAINT UQ_training_objects_code UNIQUE(code)
      )
    `);


    // ============================
    // lesson_categories
    // ============================
    await queryRunner.query(`
      CREATE TABLE lesson_categories (
        id INT IDENTITY(1,1) PRIMARY KEY,

        code NVARCHAR(50) NOT NULL,
        name NVARCHAR(255) NOT NULL,

        description NVARCHAR(MAX) NULL,

        is_active BIT NOT NULL DEFAULT 1,

        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),

        CONSTRAINT UQ_lesson_categories_code UNIQUE(code)
      )
    `);


    // ============================
    // training_lessons
    // ============================
    await queryRunner.query(`
      CREATE TABLE training_lessons (

        id INT IDENTITY(1,1) PRIMARY KEY,

        training_object_id INT NOT NULL,
        category_id INT NULL,

        code NVARCHAR(50) NOT NULL,
        name NVARCHAR(500) NOT NULL,

        duration_minutes INT NULL,

        content NVARCHAR(MAX) NULL,
        requirement NVARCHAR(MAX) NULL,

        is_active BIT NOT NULL DEFAULT 1,

        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),


        CONSTRAINT UQ_training_lessons_code 
          UNIQUE(code),


        CONSTRAINT FK_training_lessons_object
          FOREIGN KEY(training_object_id)
          REFERENCES training_objects(id),


        CONSTRAINT FK_training_lessons_category
          FOREIGN KEY(category_id)
          REFERENCES lesson_categories(id)

      )
    `);



    // ============================
    // training_locations
    // ============================
    await queryRunner.query(`
      CREATE TABLE training_locations (

        id INT IDENTITY(1,1) PRIMARY KEY,

        code NVARCHAR(50) NOT NULL,
        name NVARCHAR(255) NOT NULL,

        location_type NVARCHAR(50) NULL,

        description NVARCHAR(MAX) NULL,

        is_active BIT NOT NULL DEFAULT 1,


        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),


        CONSTRAINT UQ_training_locations_code
          UNIQUE(code)

      )
    `);



    // ============================
    // training_schedules
    // ============================
    await queryRunner.query(`
      CREATE TABLE training_schedules (

        id INT IDENTITY(1,1) PRIMARY KEY,


        unit_id INT NOT NULL,

        lesson_id INT NOT NULL,

        location_id INT NULL,


        training_date DATE NOT NULL,

        start_time TIME NULL,

        end_time TIME NULL,


        instructor_id INT NULL,


        status NVARCHAR(50) NOT NULL DEFAULT 'PLAN',


        note NVARCHAR(MAX) NULL,


        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),



        CONSTRAINT FK_training_schedule_unit
          FOREIGN KEY(unit_id)
          REFERENCES units(id),



        CONSTRAINT FK_training_schedule_lesson
          FOREIGN KEY(lesson_id)
          REFERENCES training_lessons(id),



        CONSTRAINT FK_training_schedule_location
          FOREIGN KEY(location_id)
          REFERENCES training_locations(id),



        CONSTRAINT FK_training_schedule_instructor
          FOREIGN KEY(instructor_id)
          REFERENCES users(id)

      )
    `);



    // Index phục vụ tra cứu lịch
    await queryRunner.query(`
      CREATE INDEX IDX_training_schedule_date
      ON training_schedules(training_date)
    `);


    await queryRunner.query(`
      CREATE INDEX IDX_training_schedule_unit
      ON training_schedules(unit_id)
    `);

  }



  public async down(queryRunner: QueryRunner): Promise<void> {


    await queryRunner.query(`
      DROP INDEX IDX_training_schedule_unit
      ON training_schedules
    `);


    await queryRunner.query(`
      DROP INDEX IDX_training_schedule_date
      ON training_schedules
    `);


    await queryRunner.query(`
      DROP TABLE training_schedules
    `);


    await queryRunner.query(`
      DROP TABLE training_locations
    `);


    await queryRunner.query(`
      DROP TABLE training_lessons
    `);


    await queryRunner.query(`
      DROP TABLE lesson_categories
    `);


    await queryRunner.query(`
      DROP TABLE training_objects
    `);

  }
}