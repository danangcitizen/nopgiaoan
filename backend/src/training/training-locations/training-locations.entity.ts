import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    OneToMany
   } from 'typeorm';
   
   
   import { TrainingSchedule } from 'src/training/training-schedules/training-schedules.entity';
   
   
   
   @Entity('training-locations')
   export class TrainingLocation {
   
   
    @PrimaryGeneratedColumn()
    id:number;
   
   
    @Column({
     length:255
    })
    name:string;
   
   
    @Column({
     type:'nvarchar',
     length:500,
     nullable:true
    })
    description?:string;
   
   
   
    @Column({
     default:true
    })
    isActive:boolean;
   
   
   
    @OneToMany(
     ()=>TrainingSchedule,
     schedule=>schedule.location
    )
    schedules:TrainingSchedule[];
   
   }