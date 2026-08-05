import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from "typeorm";

import { TrainingObject } from "src/training/training-objects/training-object.entity";

import { LessonCategory } from "src/training/lesson-categories/lesson-category.entity";

import { TrainingSchedule } from "src/training/training-schedules/training-schedules.entity";

@Entity("training-lessons")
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
    name: "training_object_id",
  })
  trainingObject: TrainingObject;

  @Column()
  trainingObjectId: number;

  @ManyToOne(() => LessonCategory, (category) => category.lessons, {
    nullable: false,
  })
  @JoinColumn({
    name: "category_id",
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
}
