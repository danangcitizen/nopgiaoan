import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from "typeorm";
export class CreateUnitsTable1699999999990 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
      // 1. Tạo bảng units
      await queryRunner.createTable(
        new Table({
          name: "units",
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
              name: "type",
              type: "nvarchar",
              length: "50",
              isNullable: false,
            },
            {
              name: "parentId",
              type: "int",
              isNullable: true,
            },
          ],
        }),
        true
      );
  
      // 2. Tạo Check Constraint cho Enum type
      await queryRunner.query(`
              ALTER TABLE [units] ADD CONSTRAINT [CHK_units_type] 
              CHECK ([type] IN (
                  'LU_DOAN', 'TIEU_DOAN', 'DAI_DOI', 'TRUNG_DOI', 
                  'LU_DOAN_C_UY', 'TIEU_DOAN_CTV', 'DAI_DOI_CTV'
              ))
          `);
  
      // 3. Tạo Foreign Key tự tham chiếu (Self-Referencing FK)
      await queryRunner.createForeignKey(
        "units",
        new TableForeignKey({
          name: "FK_units_parent",
          columnNames: ["parentId"],
          referencedColumnNames: ["id"],
          referencedTableName: "units",
          onDelete: "NO ACTION",
          onUpdate: "NO ACTION",
        })
      );
    }
  
    public async down(queryRunner: QueryRunner): Promise<void> {
      // Xóa Foreign Key
      await queryRunner.dropForeignKey("units", "FK_units_parent");
      // Xóa Bảng
      await queryRunner.dropTable("units");
    }
  }