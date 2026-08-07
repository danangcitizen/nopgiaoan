import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";

import { TrainingSchedule } from "src/training/training-schedules/training-schedules.entity";

@Entity("training_locations")
export class TrainingLocation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    length: 255,
  })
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

  @OneToMany(() => TrainingSchedule, (schedule) => schedule.location)
  schedules: TrainingSchedule[];
}
