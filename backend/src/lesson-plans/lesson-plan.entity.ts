import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, JoinColumn, OneToMany, Index } from "typeorm";
import { Unit } from "../units/unit.entity";
import { User } from "../users/user.entity";
import { Deadline } from "../deadlines/deadline.entity";

import { LessonPlanFile } from "src/training/lesson-plan-files/lesson-plan-files.entity";

export enum LessonPlanValidStatus {
  VALID = "VALID", // File nguyên vẹn, chữ ký số hợp lệ, nộp đúng hạn
  INVALID_SIGNATURE = "INVALID_SIGNATURE", // Chữ ký không hợp lệ hoặc file bị chỉnh sửa sau khi ký
  CORRUPTED = "CORRUPTED", // File bị hỏng, không thể đọc hoặc giải nén
  OUTDATED = "OUTDATED", // Nộp quá hạn
  FAILED = "FAILED", // Không đạt yêu cầu
}

@Entity("lesson_plans")
@Index("IDX_LESSONPLAN_UNIT", ["unitId"])
@Index("IDX_LESSONPLAN_SUBMITTED_BY", ["submittedById"])
@Index("IDX_LESSONPLAN_DEADLINE", ["deadlineId"])
@Index("IDX_LESSONPLAN_GROUP", ["groupId"])
@Index("IDX_LESSONPLAN_YEAR_MONTH", ["year", "month"])
@Index("IDX_LESSONPLAN_YEAR_MONTH_WEEK", ["year", "month", "week"])
@Index("IDX_LESSONPLAN_UNIT_PERIOD", ["unitId", "year", "month", "type"])
export class LessonPlan {
  @PrimaryGeneratedColumn({ type: "int" })
  id: number;

  @Column({ type: "nvarchar", length: 255 })
  title: string;

  @Column({ type: "nvarchar", length: 255, name: "fileName" })
  fileName: string;

  @Column({ type: "nvarchar", length: 255, name: "filePath" })
  filePath: string;

  @Column({ type: "int", nullable: true })
  week: number | null;

  @Column({ type: "int" })
  month: number;

  @Column({ type: "int" })
  year: number;

  @Column({ type: "nvarchar", length: 20, default: "CHUA_KY" })
  status: string;

  @Column({ type: "int", nullable: true, name: "unitId" })
  unitId: number | null;

  @ManyToOne(() => Unit, (unit) => unit.lessonPlans, { onDelete: "NO ACTION" })
  @JoinColumn({ name: "unitId" })
  unit: Unit;

  @Column({ type: "int", nullable: true, name: "submittedById" })
  submittedById: number | null;

  @ManyToOne(() => User, { eager: false, onDelete: "NO ACTION" })
  @JoinColumn({ name: "submittedById" })
  submittedBy: User;

  @CreateDateColumn({ type: "datetime2", precision: 6, name: "submittedAt", default: () => "SYSDATETIME()" })
  submittedAt: Date;

  @Column({ type: "int", nullable: true, name: "deadlineId" })
  deadlineId: number | null;

  @ManyToOne(() => Deadline, { eager: false, onDelete: "SET NULL" })
  @JoinColumn({ name: "deadlineId" })
  deadline: Deadline;

  @Column({ type: "int", nullable: true, name: "groupId" })
  groupId: number | null;

  @Column({ name: "isValid", type: "nvarchar", length: 30, default: LessonPlanValidStatus.VALID })
  isValid: LessonPlanValidStatus;

  @Column({ type: "int", default: 1, name: "requiredCount" })
  requiredCount: number;

  @Column({ type: "nvarchar", length: 20, default: "SUBMISSION" })
  type: string;

  @Column({ type: "int", nullable: true, name: "approvedById" })
  approvedById: number | null;

  @Column({ type: "datetime2", nullable: true, name: "approvedAt" })
  approvedAt: Date | null;

  @Column({ name: "fileHash", type: "nvarchar", length: 64, nullable: true })
  fileHash: string | null;

  @Column({ name: "signerInfo", type: "nvarchar", length: "MAX", nullable: true })
  signerInfo: any;

  @Column({ name: "submitterInfo", type: "nvarchar", length: "MAX", nullable: true })
  submitterInfo: any;

  @Column({
    type: "nvarchar",
    length: 255,
    nullable: true,
    name: "pdfFileName",
  })
  pdfFileName: string | null;

  @Column({
    type: "nvarchar",
    length: 255,
    nullable: true,
    name: "pdfFilePath",
  })
  pdfFilePath: string | null;

  @Column({
    type: "datetime2",
    nullable: true,
    name: "pdfGeneratedAt",
  })
  pdfGeneratedAt: Date | null;

  @Column({
    type: "nvarchar",
    length: 64,
    nullable: true,
    name: "originalFileHash",
  })
  originalFileHash: string | null;

  @Column({
    type: "nvarchar",
    length: 64,
    nullable: true,
    name: "pdfFileHash",
  })
  pdfFileHash: string | null;

}
