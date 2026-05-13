import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  OneToOne,    // 👈 Thêm dòng này
  JoinColumn   // 👈 Thêm dòng này
} from "typeorm";
import { Unit } from "../units/unit.entity";
import { LessonPlan } from "../lesson-plans/lesson-plan.entity";
import { Exclude } from "class-transformer";
import { Notification } from "src/notification/notification.entity";
import { DigitalSignature } from "src/digital-signatures/digital-signature.entity";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  username: string;

  @Exclude()
  @Column()
  password: string;

  @Column()
  role: string;

  @Column({ nullable: true, type: "varchar" })
  refreshToken: string | null;

  @Column({ type: "datetime", nullable: true })
  lastLoginAt: Date | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  lastLoginIp: string | null;

  @Column({ type: "datetime", nullable: true })
  lastPasswordChangeAt: Date | null;

  @ManyToOne(() => Unit, (u) => u.users)
  unit: Unit;

  @Column()
  unitId: number;

  @OneToMany(() => LessonPlan, (lp) => lp.submittedBy)
  lessonPlans: LessonPlan[];

  @OneToMany(() => Notification, (n) => n.user)
  notifications: Notification[];

  @Column({ default: false })
  forceChangePassword: boolean;

  @Column({ type: "datetime", nullable: true })
  lastActiveAt: Date | null;

  @OneToOne(() => DigitalSignature, (sig) => sig.user)
  digitalSignature: DigitalSignature;

}
