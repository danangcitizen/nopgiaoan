import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { LessonPlan } from "src/lesson-plans/lesson-plan.entity";
import { TrainingLesson } from "src/training/training-lessons/training-lessons.entity";

@Entity("lesson_plan_files")
export class LessonPlanFile {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  lessonId: number;

  @ManyToOne(() => TrainingLesson, (lesson) => lesson.files, {
    onDelete: "CASCADE",
  })
  @JoinColumn({
    name: "lessonId",
  })
  lesson: TrainingLesson;

  @Column()
  originalFileName: string;

  @Column()
  docxPath: string;

  @Column({ nullable: true })
  pdfPath: string;
}
