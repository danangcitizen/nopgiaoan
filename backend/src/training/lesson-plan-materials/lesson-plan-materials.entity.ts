import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { LessonPlan } from "src/lesson-plans/lesson-plan.entity";
import { TrainingMaterial } from "src/training/training-materials/training-materials.entity";
import { TrainingLesson } from "src/training/training-lessons/training-lessons.entity";

@Entity("lesson_plan_materials")
export class LessonPlanMaterial {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  lessonId: number;

  @ManyToOne(() => TrainingLesson, (lesson) => lesson.materials, { onDelete: "CASCADE" })
  @JoinColumn({ name: "lessonId" })
  lesson: TrainingLesson;

  @Column()
  materialId: number;

  @ManyToOne(() => TrainingMaterial, (material) => material.lessonPlans, { onDelete: "CASCADE" })
  @JoinColumn({ name: "materialId" })
  material: TrainingMaterial;

  @Column({ default: 1 })
  sortOrder: number;
}
