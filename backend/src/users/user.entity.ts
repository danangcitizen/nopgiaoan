import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  OneToOne, // 👈 Thêm dòng này
  JoinColumn, // 👈 Thêm dòng này
} from "typeorm";
import { Unit } from "../units/unit.entity";
import { LessonPlan } from "../lesson-plans/lesson-plan.entity";
import { Exclude } from "class-transformer";
import { Notification } from "src/notification/notification.entity";
import { DigitalSignature } from "src/digital-signatures/digital-signature.entity";
import { TrainingPlanImport } from "src/training/training-plan-import/training-plan-import.entity";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "nvarchar", length: 100 })
  username: string;

  @Column({ name: "fullName", type: "nvarchar", length: 100, nullable: true })
  fullName: string;

  @Column({ type: "nvarchar", length: 100, nullable: true })
  position: string;

  @Exclude()
  @Column({ type: "nvarchar", length: 255 })
  password: string;

  @Column({ type: "nvarchar", length: 50 })
  role: string;

  @Column({ nullable: true, type: "nvarchar", length: 50 })
  rank: string;

  @Column({ nullable: true, type: "nvarchar", length: "MAX" })
  refreshToken: string | null;

  @Column({ type: "datetime2", nullable: true })
  lastLoginAt: Date | null;

  @Column({ type: "nvarchar", length: 255, nullable: true })
  lastLoginIp: string | null;

  @Column({ type: "datetime2", nullable: true })
  lastPasswordChangeAt: Date | null;

  @ManyToOne(() => Unit, (u) => u.users)
  unit: Unit;

  @Column({ type: "int" })
  unitId: number;

  @OneToMany(() => LessonPlan, (lp) => lp.submittedBy)
  lessonPlans: LessonPlan[];

  @OneToMany(() => TrainingPlanImport, (trainingImport) => trainingImport.createdBy)
  imports: TrainingPlanImport[];

  @OneToMany(() => Notification, (notification) => notification.user) // Dùng () => Notification
  notifications: Notification[];

  @Column({ type: "bit", default: 0 })
  forceChangePassword: boolean;

  @Column({ type: "datetime2", nullable: true })
  lastActiveAt: Date | null;

  @OneToOne(() => DigitalSignature, (sig) => sig.user)
  digitalSignature: DigitalSignature;
}
