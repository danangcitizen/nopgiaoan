import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, AfterLoad } from "typeorm";
import { User } from "../users/user.entity";

@Entity("digital_signatures")
export class DigitalSignature {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, (user) => user.digitalSignature, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: "int" })
  userId: number;

  @Column({ name: "imagePath", type: "nvarchar", length: 255 })
  imagePath: string;

  @Column({
    type: "nvarchar",
    length: 255,
    nullable: true,
    select: true,
  })
  pinHash: string;

  @Column({ type: "bit", default: true })
  mustChangePin: boolean;

  @CreateDateColumn({ type: "datetime2", default: () => "GETDATE()" })
  createdAt: Date;

  @UpdateDateColumn({ type: "datetime2", default: () => "GETDATE()" })
  updatedAt: Date;

  @DeleteDateColumn({ type: "datetime2", nullable: true })
  deletedAt?: Date;

  @AfterLoad()
  formatUrl() {
    if (!this.imagePath) return;
    if (this.imagePath.startsWith("http://") || this.imagePath.startsWith("https://")) {
      return;
    }
    const baseUrl = process.env.BACKEND_URL || "http://localhost:3000";
    this.imagePath = `${baseUrl}/${this.imagePath.replace(/^\/+/, "")}`;
  }
}

