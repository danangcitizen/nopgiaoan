import { 
  Entity, 
  PrimaryGeneratedColumn, 
  Column, 
  CreateDateColumn, 
  UpdateDateColumn 
} from 'typeorm';

@Entity('positions')
export class Position {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  // Dùng nvarchar để hỗ trợ tiếng Việt có dấu
  @Column({ type: 'nvarchar', length: 150, nullable: false })
  name: string;

  // Mã viết liền không dấu nên dùng varchar
  @Column({ type: 'varchar', length: 20, nullable: false })
  code: string;

  // Sử dụng datetime2 và GETDATE() chuẩn cho SQL Server
  @CreateDateColumn({ type: 'datetime2', default: () => 'GETDATE()' })
  created_at: Date;

  // Đã bỏ onUpdate
  @UpdateDateColumn({ type: 'datetime2', default: () => 'GETDATE()' })
  updated_at: Date;
}