import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn, CreateDateColumn, UpdateDateColumn, Index } from "typeorm";

import { User } from "src/users/user.entity";
import { TrainingPlanImportDetail } from "src/training/training-plan-import-detail/training-plan-import-detail.entity";

export enum TrainingImportStatus {
  PENDING = "PENDING",
  PROCESSING = "PROCESSING",
  SUCCESS = "SUCCESS",
  FAILED = "FAILED",
}

@Entity("training_plan_imports")
export class TrainingPlanImport {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255 })
  originalFileName: string;

  @Column({ length: 255 })
  storedFileName: string;

  @Column({ length: 500 })
  filePath: string;

  @Column({ length: 10 })
  fileExtension: string;

  @Column({ length: 64 })
  fileHash: string;

  @Index()
  @Column({
    type: "varchar",
    length: 20,
    default: TrainingImportStatus.PENDING,
  })
  status: TrainingImportStatus;

  @Column({
    type: "int",
    default: 0,
  })
  totalRows: number;

  @Column({
    type: "int",
    default: 0,
  })
  successRows: number;

  @Column({
    type: "int",
    default: 0,
  })
  errorRows: number;

  @Column({
    type: "nvarchar",
    length: 500,
    nullable: true,
  })
  remark?: string;

  @Column()
  createdById: number;

  @ManyToOne(() => User, (user) => user.imports, {
    nullable: false,
    onDelete: "NO ACTION",
  })
  @JoinColumn({
    name: "createdById",
  })
  createdBy: User;

  @OneToMany(() => TrainingPlanImportDetail, (detail) => detail.import)
  details: TrainingPlanImportDetail[];

  @Index()
  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
  @Column({
    type: "datetime",
    nullable: true,
  })
  processedAt?: Date;

  @Column({
    type: "nvarchar",
    length: 1000,
    nullable: true,
  })
  errorMessage?: string;
}
