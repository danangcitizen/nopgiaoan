import { 
  Entity, 
  PrimaryGeneratedColumn, 
  Column, 
  OneToMany, 
  ManyToOne, 
  JoinColumn 
} from 'typeorm';
import { LessonPlan } from '../lesson-plans/lesson-plan.entity';
import { User } from '../users/user.entity';
import { Deadline } from '../deadlines/deadline.entity';

export enum UnitType {
  LU_DOAN = "LU_DOAN",
  TIEU_DOAN = "TIEU_DOAN",
  DAI_DOI = "DAI_DOI",
  TRUNG_DOI = "TRUNG_DOI",
  LU_DOAN_C_UY = "LU_DOAN_C_UY",
  TIEU_DOAN_CTV = "TIEU_DOAN_CTV",
  DAI_DOI_CTV = "DAI_DOI_CTV",
}

@Entity('units')
export class Unit {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  // Dùng nvarchar để lưu tên Tiếng Việt có dấu
  @Column({ type: 'nvarchar', length: 150, nullable: false })
  name: string;

  // Dùng nvarchar/varchar kết hợp enum cho SQL Server
  @Column({
    type: 'nvarchar',
    length: 50,
    enum: UnitType,
    nullable: false
  })
  type: UnitType;

  @Column({ type: 'int', nullable: true })
  parentId?: number;

  @ManyToOne(() => Unit, (u) => u.children, { onDelete: 'NO ACTION', nullable: true })
  @JoinColumn({ name: 'parentId' })
  parent?: Unit;

  @OneToMany(() => Unit, (u) => u.parent)
  children: Unit[];

  @OneToMany(() => LessonPlan, (lp) => lp.unit)
  lessonPlans: LessonPlan[];

  @OneToMany(() => User, (u) => u.unit)
  users: User[];

  @OneToMany(() => Deadline, (d) => d.unit)
  deadlines: Deadline[];
}