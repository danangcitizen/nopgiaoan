import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../users/user.entity'; // Đảm bảo đường dẫn đúng với project của bạn

@Entity('digital_signatures')
export class DigitalSignature {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  signatureUrl: string; // Lưu path file: /uploads/signatures/user_1_sig.png

  @Column({ default: true })
  isActive: boolean;

  @OneToOne(() => User, (user) => user.digitalSignature)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

}