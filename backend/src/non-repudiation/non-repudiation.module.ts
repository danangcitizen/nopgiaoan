import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NonRepudiationService } from './non-repudiation.service';
// Đồng chí chỉnh lại đường dẫn import thực thể LessonPlan cho đúng với cấu trúc dự án của mình
import { LessonPlan } from 'src/lesson-plans/lesson-plan.entity';

@Module({
  imports: [
    // Đăng ký Repository để Service có thể thực hiện lệnh `.update()` ghi nhận trạng thái isValid
    TypeOrmModule.forFeature([LessonPlan]),
  ],
  providers: [NonRepudiationService],
  exports: [NonRepudiationService], // 🚀 Xuất khẩu để các Module khác mở quyền sử dụng
})
export class NonRepudiationModule {}