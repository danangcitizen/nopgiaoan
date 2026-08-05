import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from "typeorm";
import { Unit } from "../units/unit.entity";
import { LessonPlan } from "../lesson-plans/lesson-plan.entity";
import { User } from "../users/user.entity";

export enum AssignedByType {
  LU_DOAN = "LU_DOAN",
  TIEU_DOAN = "TIEU_DOAN",
  DAI_DOI = "DAI_DOI",
  TRUNG_DOI = "TRUNG_DOI",
  LU_DOAN_C_UY = "LU_DOAN_C_UY",
  TIEU_DOAN_CTV = "TIEU_DOAN_CTV",
  DAI_DOI_CTV = "DAI_DOI_CTV",
}

@Entity("deadlines")
export class Deadline {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  week: number;

  @Column({ type: "int" })
  month: number;

  @Column({ type: "int" })
  year: number;

  @Column({ type: "datetime2" })
  dueDate: Date;

  @Column({ type: "bit", default: true })
  appliesToAll: boolean;

  @Column({ type: "int", nullable: true })
  unitId: number;

  @ManyToOne(() => Unit, (u) => u.deadlines, { nullable: true })
  @JoinColumn({ name: "unitId" })
  unit: Unit;

  @Column({ type: "int", default: 1, comment: "Số lượng giáo án bắt buộc phải nộp" })
  requiredCount: number;

  @Column({ type: "nvarchar", length: 50, nullable: true })
  assignedBy: AssignedByType;

  @Column({ type: "int", nullable: true })
  assignedByUnitId: number | null;

  @ManyToOne(() => Unit, { eager: false, nullable: true })
  @JoinColumn({ name: "assignedByUnitId" })
  assignedByUnit: Unit;

  @Column({ type: "int" })
  createdById: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: "createdById" })
  createdBy: User;

  @OneToMany(() => LessonPlan, (lp) => lp.deadline)
  lessonPlans: LessonPlan[];

  @Column({ type: "nvarchar", length: 255, nullable: true })
  title: string;
}

