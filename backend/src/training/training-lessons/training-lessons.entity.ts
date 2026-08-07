import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from "typeorm";

import { TrainingObject } from "src/training/training-object/training-object.entity";

import { LessonCategory } from "src/training/lesson-categories/lesson-category.entity";

import { TrainingSchedule } from "src/training/training-schedules/training-schedules.entity";
import { LessonPlanMaterial } from "src/training/lesson-plan-materials/lesson-plan-materials.entity";
import { LessonPlanFile } from "src/training/lesson-plan-files/lesson-plan-files.entity";

@Entity("training_lessons")
export class TrainingLesson {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    length: 50,
  })
  code: string;

  @Column({
    length: 255,
  })
  name: string;

  @ManyToOne(() => TrainingObject, (obj) => obj.lessons, {
    nullable: false,
  })
  @JoinColumn({
    name: "trainingObjectId",
  })
  trainingObject: TrainingObject;

  @Column()
  trainingObjectId: number;

  @ManyToOne(() => LessonCategory, (category) => category.lessons, {
    nullable: false,
  })
  @JoinColumn({
    name: "categoryId",
  })
  category: LessonCategory;

  @Column()
  categoryId: number;

  @Column({
    type: "int",
    default: 1,
  })
  period: number;

  @Column({
    type: "nvarchar",
    length: 1000,
    nullable: true,
  })
  content?: string;

  @OneToMany(() => TrainingSchedule, (schedule) => schedule.lesson)
  schedules: TrainingSchedule[];

  @OneToMany(() => LessonPlanMaterial, (material) => material.lesson)
  materials: LessonPlanMaterial[];

  @OneToMany(() => LessonPlanFile, (file) => file.lesson)
  files: LessonPlanFile[];
}
