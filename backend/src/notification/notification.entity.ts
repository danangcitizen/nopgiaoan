// // src/notification/notification.entity.ts
// import {
//   Entity,
//   PrimaryGeneratedColumn,
//   Column,
//   ManyToOne,
//   CreateDateColumn,
//   JoinColumn,
// } from "typeorm";
// import { User } from "../users/user.entity";

// @Entity("notification")
// export class Notification {
//   @PrimaryGeneratedColumn()
//   id: number;

//   @ManyToOne(() => User, (user) => user.notifications, {
//     onDelete: "CASCADE",
//   })
//   @JoinColumn({ name: "userId" })
//   user: User;

//   @Column()
//   title: string;

//   @Column({ type: "text" })
//   content: string;

//   @Column({ default: 0 })
//   isRead: boolean;

//   @Column({ nullable: true })
//   refType: string; // DEADLINE

//   @Column({ nullable: true })
//   refId: number; // deadlineId

//   // @CreateDateColumn()
//   // createdAt: Date;
//   @CreateDateColumn({ type: "datetime", precision: 6 })
//   createdAt: Date;
//   /* ================= QUAN HỆ VỚI USER ================= */

//   @Column({ name: "userId", nullable: true }) // Cột lưu ID người nhận
//   userId: number;

//   @ManyToOne(() => User, (user) => user.notifications, {
//     onDelete: "CASCADE", // Tự xóa thông báo khi xóa User
//   })
//   @JoinColumn({ name: "userId" })
//   user: User;
// }



import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  JoinColumn,
} from "typeorm";
import { User } from "../users/user.entity";

@Entity("notification") // Khớp với tên bảng trong database
export class Notification {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ type: "text" })
  content: string;

  /**
   * isRead: 0 (chưa đọc), 1 (đã đọc)
   * Sử dụng kiểu number để khớp với dữ liệu thực tế 0/1 trong ảnh database
   */
  @Column({ default: 0 }) 
  isRead: number;

  @Column({ nullable: true })
  refType: string; // VD: 'DEADLINE'

  @Column({ nullable: true })
  refId: number; // ID của đối tượng liên quan (deadlineId)

  @CreateDateColumn({ type: "datetime", precision: 6 })
  createdAt: Date;

  /* ================= QUAN HỆ VỚI USER ================= */

  @Column({ name: "userId", nullable: true }) // Cột lưu ID người nhận
  userId: number;

  @ManyToOne(() => User, (user) => user.notifications, {
    onDelete: "CASCADE", // Tự xóa thông báo khi xóa User
  })
  @JoinColumn({ name: "userId" })
  user: User;
}