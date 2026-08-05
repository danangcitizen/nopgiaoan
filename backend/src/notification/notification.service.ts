// src/notification/notifications.service.ts
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Notification } from "./notification.entity";

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly repo: Repository<Notification>,
  ) {}

  // 🎯 BỔ SUNG: Hàm tạo một thông báo đơn lẻ phục vụ luồng phê duyệt/từ chối giáo án
  async createNotification(data: Partial<Notification>): Promise<Notification> {
    const newNotification = this.repo.create(data);
    return await this.repo.save(newNotification);
  }

  createMany(data: Partial<Notification>[]) {
    return this.repo.save(this.repo.create(data));
  }

  getByUser(userId: number) {
    return this.repo
      .createQueryBuilder("n")
      .where("n.userId = :userId", { userId })
      .orderBy("n.createdAt", "DESC")
      .getMany();
  }

  async countUnread(userId: number): Promise<number> {
    return await this.repo
      .createQueryBuilder("n")
      .where("n.userId = :userId", { userId })
      .andWhere("n.isRead = 0") 
      .getCount();
  }

  markRead(id: number, userId: number) {
    return this.repo
      .createQueryBuilder()
      .update(Notification)
      .set({ isRead: true })
      .where("id = :id", { id })
      .andWhere("userId = :userId", { userId })
      .execute();
  }

  readAll(userId: number) {
    return this.repo
      .createQueryBuilder()
      .update(Notification)
      .set({ isRead: true })
      .where("userId = :userId", { userId })
      .andWhere("isRead = false")
      .execute();
  }
}
    