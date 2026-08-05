// src/audit-logs/AuditLog.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";

@Entity("audit_logs")
export class AuditLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int", nullable: true })
  adminId: number | null;

  @Column({ type: "int", nullable: true })
  targetUserId: number | null;

  @Column({ type: "text", nullable: true })
  description: string | null;

  @Column({ type: "text", nullable: true })
  userAgent: string | null;

  @CreateDateColumn({ type: "datetime2", default: () => "GETDATE()" })
  createdAt: Date;

  @Column({ type: "varchar", length: 255 })
  action: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  ipAddress: string | null;
}