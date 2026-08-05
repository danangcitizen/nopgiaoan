import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from "typeorm";
export class CreatePositionsTable1700000000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.createTable(
        new Table({
          name: "positions",
          columns: [
            {
              name: "id",
              type: "int",
              isPrimary: true,
              isGenerated: true,
              generationStrategy: "increment",
            },
            {
              name: "name",
              type: "nvarchar",
              length: "150",
              isNullable: false,
            },
            {
              name: "code",
              type: "varchar",
              length: "20",
              isNullable: false,
            },
            {
              name: "created_at",
              type: "datetime2",
              default: "GETDATE()",
              isNullable: false,
            },
            {
              name: "updated_at",
              type: "datetime2",
              default: "GETDATE()",
              isNullable: false,
            },
          ],
        }),
        true
      );
    }
  
    public async down(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.dropTable("positions");
    }
  }