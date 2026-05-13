import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { LessonPlan } from '../lesson-plans/lesson-plan.entity';
import { User } from '../users/user.entity';
import { Deadline } from '../deadlines/deadline.entity';

export enum UnitType {
  LU_DOAN = "LU_DOAN",
  TIEU_DOAN = "TIEU_DOAN",
  DAI_DOI = "DAI_DOI",
  TRUNG_DOI = "TRUNG_DOI",
}

@Entity('units')
export class Unit {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({
    type: 'enum',
    enum: UnitType,
  })
  type: UnitType;

  @ManyToOne(() => Unit, (u) => u.children, { nullable: true })
  @JoinColumn({ name: 'parentId' })
  parent?: Unit;

  @Column({ nullable: true })
  parentId: number;

  @OneToMany(() => Unit, (u) => u.parent)
  children: Unit[];

  @OneToMany(() => LessonPlan, (lp) => lp.unit)
  lessonPlans: LessonPlan[];

  @OneToMany(() => User, (u) => u.unit)
  users: User[];

  @OneToMany(() => Deadline, (d) => d.unit)
  deadlines: Deadline[];
}
