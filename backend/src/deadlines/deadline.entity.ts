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
  TRUNG_DOI = 'TRUNG_DOI'
}

@Entity("deadlines")
export class Deadline {
  @PrimaryGeneratedColumn()
  id: number;

  /* ================= THỜI GIAN ================= */

  @Column()
  week: number;

  @Column()
  month: number;

  @Column()
  year: number;

  @Column({ type: "datetime" })
  dueDate: Date;

  /* ================= PHẠM VI ÁP DỤNG ================= */

  @Column({ default: true })
  appliesToAll: boolean;

  // Đơn vị ĐƯỢC giao (đơn vị nhận)
  @Column({ nullable: true })
  unitId: number;

  @ManyToOne(() => Unit, (u) => u.deadlines, { nullable: true })
  @JoinColumn({ name: "unitId" })
  unit: Unit;

  @Column({ default: 1 })
  requiredCount: number;

  /* ================= ĐƠN VỊ GIAO ================= */

  // Cấp giao (LỮ ĐOÀN / TIỂU ĐOÀN / ĐẠI ĐỘI)
  @Column({
    type: "enum",
    enum: AssignedByType,
    nullable: true,
  })
  assignedBy: AssignedByType;

  // ⭐⭐ ĐƠN VỊ GIAO CỤ THỂ (MỚI THÊM) ⭐⭐
  @Column({ type: "int", nullable: true })
  assignedByUnitId: number | null;

  @ManyToOne(() => Unit, { eager: false, nullable: true })
  @JoinColumn({ name: "assignedByUnitId" })
  assignedByUnit: Unit;

  /* ================= NGƯỜI TẠO ================= */

  @Column()
  createdById: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: "createdById" })
  createdBy: User;

  /* ================= LIÊN KẾT GIÁO ÁN ================= */

  @OneToMany(() => LessonPlan, (lp) => lp.deadline)
  lessonPlans: LessonPlan[];

  /* ================= KHÁC ================= */

  @Column({ nullable: true })
  title: string;
}
