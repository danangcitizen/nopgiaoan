import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, Index } from "typeorm";

import { TrainingPlanImport } from "src/training/training-plan-import/training-plan-import.entity";
import { TrainingSchedule } from "src/training/training-schedules/training-schedules.entity";

export enum TrainingImportDetailStatus {
  PENDING = "PENDING",
  MAPPED = "MAPPED",
  FAILED = "FAILED",
  IGNORED = "IGNORED",
}

@Entity("training_plan_import_details")
export class TrainingPlanImportDetail {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column()
  importId: number;

  @ManyToOne(() => TrainingPlanImport, (trainingImport) => trainingImport.details, {
    nullable: false,
    onDelete: "CASCADE",
  })
  @JoinColumn({
    name: "importId",
  })
  import: TrainingPlanImport;

  @Column()
  rowNumber: number;

  @Index()
  @Column({
    type: "date",
    nullable: true,
  })
  trainingDate?: Date;

  @Column({
    type: "nvarchar",
    length: 500,
    nullable: true,
  })
  lessonName?: string;

  @Column({
    type: "nvarchar",
    length: 200,
    nullable: true,
  })
  trainingObjectName?: string;

  @Column({
    type: "nvarchar",
    length: 200,
    nullable: true,
  })
  locationName?: string;

  @Column({
    type: "nvarchar",
    length: 200,
    nullable: true,
  })
  unitName?: string;

  @Column({
    type: "nvarchar",
    length: 100,
    nullable: true,
  })
  instructor?: string;

  @Column({
    type: "time",
    nullable: true,
  })
  startTime?: string;

  @Column({
    type: "time",
    nullable: true,
  })
  endTime?: string;

  @Column({
    type: "decimal",
    precision: 5,
    scale: 2,
    nullable: true,
  })
  duration?: number;

  @Column({
    type: "nvarchar",
    length: "MAX",
    nullable: true,
  })
  rawData?: string;

  @Column({
    type: "nvarchar",
    length: 1000,
    nullable: true,
  })
  errorMessage?: string;

  @Column({
    type: "varchar",
    length: 20,
    default: TrainingImportDetailStatus.PENDING,
  })
  parseStatus: TrainingImportDetailStatus;

  @Column({
    nullable: true,
  })
  scheduleId?: number;

  @ManyToOne(() => TrainingSchedule, {
    nullable: true,
    onDelete: "SET NULL",
  })
  @JoinColumn({
    name: "scheduleId",
  })
  schedule?: TrainingSchedule;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
  @Column({
    type: "nvarchar",
    length: 100,
    nullable: true,
  })
  responsibleLevel?: string; // bt, pct, ct...

  @Column({
    type: "nvarchar",
    length: "MAX",
    nullable: true,
  })
  equipment?: string;

  @Column({
    type: "bit",
    default: false,
  })
  isConfirmed: boolean;

  // TrainingPlanImportDetail
  @Column({ type: "varchar", length: 20, nullable: true })
  lessonMatchStatus?: string; // 'MATCHED' | 'UNMATCHED' | 'MANUAL'

  @Column({ type: "datetime", nullable: true })
  lessonMatchedAt?: Date;
}
