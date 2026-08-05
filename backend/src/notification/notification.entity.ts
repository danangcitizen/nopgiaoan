import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, JoinColumn } from "typeorm";
import { User } from "../users/user.entity";

@Entity("notification")
export class Notification {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "nvarchar", length: 255 })
  title: string;

  @Column({ type: "nvarchar", length: "MAX" })
  content: string;

  @Column({
    type: "bit",
    default: false,
  })
  isRead: boolean;

  @Column({ type: "nvarchar", length: 50, nullable: true })
  refType: string; // VD: 'DEADLINE'

  @Column({ type: "int", nullable: true })
  refId: number; // ID của đối tượng liên quan (deadlineId)

  @CreateDateColumn({ type: "datetime2", default: () => "GETDATE()" })
  createdAt: Date;

  @Column({ name: "userId", type: "int", nullable: true })
  userId: number;

  @ManyToOne(() => User, (user) => user.notifications, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "userId" })
  user: User;
}
