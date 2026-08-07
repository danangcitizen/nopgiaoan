import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { TrainingLesson } from "src/training/training-lessons/training-lessons.entity";

@Entity("training_objects")
export class TrainingObject {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  name: string;

  @Column({
    type: "nvarchar",
    length: 500,
    nullable: true,
  })
  description?: string;

  @Column({
    type: 'bit', default: 1,
  })
  isActive: boolean;

  @OneToMany(() => TrainingLesson, (lesson) => lesson.trainingObject)
  lessons: TrainingLesson[];
}
