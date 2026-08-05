import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

export enum ApprovalAction {
  SEND = 'SEND',
  APPROVE = 'APPROVE',
  REJECT = 'REJECT',
  FAILED = 'FAILED',
}

@Entity('approval_logs')
export class ApprovalLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'lessonPlanId', type: 'int' })
  lessonPlanId: number;

  @Column({ name: 'approverId', type: 'int' })
  approverId: number;

  @Column({ name: 'approverInfo', type: 'nvarchar', length: 255 })
  approverInfo: string;

  @Column({ type: 'nvarchar', length: 50 })
  action: ApprovalAction;

  @Column({ type: 'nvarchar', length: 'MAX', nullable: true })
  note: string;

  @CreateDateColumn({ name: 'createdAt', type: 'datetime2' })
  createdAt: Date;
}

