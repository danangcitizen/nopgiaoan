import { LessonPlanMaterial } from "src/training/lesson-plan-materials/lesson-plan-materials.entity";
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn } from "typeorm";

@Entity("training_materials")
export class TrainingMaterial {
  @PrimaryGeneratedColumn()
  materialId: number;

  @Column()
  title: string;

  @Column({ nullable: true })
  description: string;

  @Column()
  fileName: string;

  @Column()
  filePath: string;

  @CreateDateColumn({ type: 'datetime2' })
  createdAt: Date;

  @Column({ nullable: true })
  createdBy: number; // FK → Users

  @OneToMany(() => LessonPlanMaterial, (lpMaterial) => lpMaterial.material)
  lessonPlans: LessonPlanMaterial[];
}
