// user-activity.module.ts
import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from '../../users/user.entity';
import { UserActivityInterceptor } from './user-activity.interceptor';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]), // ✅ Repo ở đây
  ],
  providers: [
    UserActivityInterceptor,
    {
      provide: APP_INTERCEPTOR,
      useClass: UserActivityInterceptor,
    },
  ],
})
export class UserActivityModule {}
