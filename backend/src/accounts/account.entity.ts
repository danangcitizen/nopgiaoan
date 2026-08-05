import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, DeleteDateColumn } from 'typeorm';
import { Position } from 'src/positions/position.entity';

@Entity('accounts')
export class Account {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ type: 'nvarchar', length: 255, nullable: false })
  fullName: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  rank: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  position: string; 

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  unit: string;

  @Column({ type: 'datetime2', nullable: false })
  start_date: Date;

  @Column({ type: 'datetime2', nullable: true })
  end_date: Date | null;

  @Column({ type: 'bit', default: true })
  is_active: boolean;

  @CreateDateColumn({ type: 'datetime2', default: () => 'GETDATE()' })
  created_at: Date;

  @DeleteDateColumn({ type: 'datetime2', nullable: true })
  deleted_at: Date; 
}
