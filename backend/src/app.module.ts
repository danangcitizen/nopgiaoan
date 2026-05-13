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

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DigitalSignaturesModule,
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get('DB_HOST'),
        port: Number(config.get('DB_PORT')),
        username: config.get('DB_USER'),
        password: config.get('DB_PASS'),
        database: config.get('DB_NAME'),
        autoLoadEntities: true,
        synchronize: false,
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
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
