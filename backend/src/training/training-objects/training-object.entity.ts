import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    OneToMany,
  } from 'typeorm';
  import { TrainingLesson } from 'src/training/training-lessons/training-lessons.entity';
  
  @Entity('training-objects')
  export class TrainingObject {
    @PrimaryGeneratedColumn()
    id: number;
  
    @Column({ length: 100 })
    name: string;
  
    @Column({
      type: 'nvarchar',
      length: 500,
      nullable: true,
    })
    description?: string;
  
    @Column({
      default: true,
    })
    isActive: boolean;
  
    @OneToMany(
      () => TrainingLesson,
      lesson => lesson.trainingObject,
    )
    lessons: TrainingLesson[];
  }