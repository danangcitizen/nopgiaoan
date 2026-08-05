import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn
   } from 'typeorm';
   
   
   import { TrainingLesson } from 'src/training/training-lessons/training-lessons.entity';
   
   
   import { TrainingLocation } from 'src/training/training-locations/training-locations.entity';
   
   
   import { Unit } from 'src/units/unit.entity';
   
   
   
   @Entity('training-schedules')
   export class TrainingSchedule {
   
   
    @PrimaryGeneratedColumn()
    id:number;
   
   
   
    @ManyToOne(
     ()=>TrainingLesson,
     lesson=>lesson.schedules,
     {
      nullable:false
     }
    )
    @JoinColumn({
     name:'lesson_id'
    })
    lesson:TrainingLesson;
   
   
    @Column()
    lessonId:number;
   
   
   
   
    @ManyToOne(
     ()=>TrainingLocation,
     location=>location.schedules,
     {
      nullable:false
     }
    )
    @JoinColumn({
     name:'location_id'
    })
    location:TrainingLocation;
   
   
    @Column()
    locationId:number;
   
   
   
    @ManyToOne(
     ()=>Unit,
     {
      nullable:false
     }
    )
    @JoinColumn({
     name:'unit_id'
    })
    unit:Unit;
   
   
    @Column()
    unitId:number;
   
   
   
    @Column({
     type:'date'
    })
    trainingDate:Date;
   
   
   
    @Column({
     type:'time'
    })
    startTime:string;
   
   
   
    @Column({
     type:'time'
    })
    endTime:string;
   
   
   
    @Column({
     type:'nvarchar',
     length:500,
     nullable:true
    })
    note?:string;
   
   
   
    @Column({
     default:true
    })
    isActive:boolean;
   
   }