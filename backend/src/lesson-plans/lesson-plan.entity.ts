import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  JoinColumn,
} from 'typeorm';
import { Unit } from '../units/unit.entity';
import { User } from '../users/user.entity';
import { Deadline } from '../deadlines/deadline.entity';
import { DigitalSignature } from 'src/digital-signatures/digital-signature.entity';

@Entity('lesson_plans')
export class LessonPlan {
  @PrimaryGeneratedColumn()
  id: number;

@Column({ type: 'int', nullable: true })
week: number | null;
  @Column()
  month: number;
  
  @Column({ type: 'int' })
  year: number;

  @Column({
    type: 'enum',
    enum: ['DA_KY', 'CHUA_KY'],
    default: 'CHUA_KY',
  })
  status: 'DA_KY' | 'CHUA_KY';

  @Column()
  fileName: string;
  @Column({ type: "varchar", length: 255 })
filePath: string;

  // Đơn vị nộp giáo án
  @ManyToOne(() => Unit, (u) => u.lessonPlans, { eager: false, nullable: true })
@JoinColumn({ name: 'unitId' })
unit: Unit;

 @Column({ type: 'int', nullable: true })
unitId: number | null;


  // Người nộp giáo án
  @ManyToOne(() => User, (u) => u.lessonPlans, { eager: false })
  @JoinColumn({ name: 'submittedById' })
  submittedBy: User;

  @Column({ nullable: true })
  submittedById: number;
  // ⭐⭐ THÊM DÒNG NÀY ⭐⭐
  @Column({ type: 'varchar', length: 255 })
  title: string;

  // Thời gian nộp
  @CreateDateColumn()
  submittedAt: Date;

  @Column({ type: 'int', nullable: true })
deadlineId: number | null;

@ManyToOne(() => Deadline, { eager: false })
@JoinColumn({ name: "deadlineId" })
deadline: Deadline;

@Column({ default: true })
isValid: boolean;

@Column({ type: 'int', nullable: true })
groupId?: number | null;
@Column({
  type: 'enum',
  enum: ['SUBMISSION', 'TEMPLATE'],
  default: 'SUBMISSION',
})
type: 'SUBMISSION' | 'TEMPLATE';

@ManyToOne(() => DigitalSignature, { nullable: true })
@JoinColumn({ name: 'signatureId' })
signature: DigitalSignature; // Chữ ký đã dùng để phê duyệt giáo án này
}
