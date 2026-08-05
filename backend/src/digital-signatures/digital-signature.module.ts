import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DigitalSignaturesService } from './digital-signature.service';
import { DigitalSignaturesController } from './digital-signature.controller';
import { DigitalSignature } from './digital-signature.entity';
import { User } from '../users/user.entity'; // Đảm bảo đúng đường dẫn tới User entity
import { NotificationsModule } from 'src/notification/notifications.module';

@Module({
  imports: [
    // Đăng ký các Entity để TypeORM tạo Repository tương ứng
    TypeOrmModule.forFeature([
      DigitalSignature, 
      User,      
    ]),
    NotificationsModule,
  ],
  controllers: [DigitalSignaturesController],
  providers: [DigitalSignaturesService],
  exports: [DigitalSignaturesService], // Export để các Module khác (như LessonPlans) có thể dùng chung logic ký
})
export class DigitalSignaturesModule {}
