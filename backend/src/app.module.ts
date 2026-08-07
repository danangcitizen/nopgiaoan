// src/app.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';

import { UnitsModule } from './units/units.module';
import { UsersModule } from './users/users.module';
import { LessonPlansModule } from './lesson-plans/lesson-plans.module';
import { DeadlinesModule } from './deadlines/deadlines.module';
import { AuthModule } from './auth/auth.module';

import { JwtAuthGuard } from './auth/Guard/jwt-auth.guard';
import { UserActivityModule } from './common/interceptors/user-activity.module';
import { DigitalSignaturesModule } from 'src/digital-signatures/digital-signature.module';
import { join } from 'path';
import { ServeStaticModule } from '@nestjs/serve-static';
import { ApprovalLogsModule } from 'src/approval-logs/approval-logs.module';
import { AuditLog } from 'src/audit-logs/AuditLog.entity';
import { LessonPlan } from 'src/lesson-plans/lesson-plan.entity';
import { ApprovalLog } from 'src/approval-logs/approval-log.entity';
import { AccountModule } from 'src/accounts/account.module';
import { PositionModule } from 'src/positions/position.module';
import { AuditLogModule } from 'src/audit-logs/auditLog.module';
import { TrainingModule } from 'src/training/training.module';

@Module({
  imports: [
    // ✨ CẤU HÌNH PHỤC VỤ FILE TĨNH (STATIC FILES)
    ServeStaticModule.forRoot({
      // Trỏ ra thư mục 'uploads' nằm ở gốc của dự án backend
      rootPath: join(process.cwd(), 'uploads'), 
      
      // Đường dẫn ảo trên URL trình duyệt (khớp với URL bạn đang gọi)
      serveRoot: '/uploads', 
    }),
    ConfigModule.forRoot({ isGlobal: true }),

    DigitalSignaturesModule,
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mssql',
        host: config.get('DB_HOST'),
        port: Number(config.get('DB_PORT')),
        username: config.get('DB_USER'),
        password: config.get('DB_PASS'),
        database: config.get('DB_NAME'),
        autoLoadEntities: true,
        // entities: [LessonPlan, ApprovalLog],
        synchronize: false,
        options: {
          encrypt: false,
          trustServerCertificate: true,
        },
      }),
      
    }),

    // 🔥 MODULE INTERCEPTOR
    UserActivityModule,
    // MODULES KHÁC
    UnitsModule,
    UsersModule,
    LessonPlansModule,
    DeadlinesModule,
    AuthModule,
    ApprovalLogsModule,
    AccountModule,
    PositionModule,
    AuditLogModule,
    TrainingModule
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
