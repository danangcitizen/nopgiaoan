import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { User } from '../users/user.entity';
import { JwtStrategy } from './jwt.strategy';
import { ConfigService } from '@nestjs/config';
import { AuditLog } from '../audit-logs/AuditLog.entity';
import { UserActivityInterceptor } from 'src/common/interceptors/user-activity.interceptor';

const jwtExpires = process.env.JWT_EXPIRES ?? '1d';
@Module({
  imports: [
     TypeOrmModule.forFeature([User,AuditLog]),

    JwtModule.registerAsync({
  inject: [ConfigService],
  useFactory: (config: ConfigService) => {
    return {
      secret: config.get<string>('JWT_SECRET'),
      signOptions: {
        expiresIn: Number(config.get('JWT_EXPIRES')),
      },
    };
  },
})
  ],
  providers: [AuthService, JwtStrategy,ConfigService ],
  controllers: [AuthController],
  exports:[AuthService]
})
export class AuthModule {}
