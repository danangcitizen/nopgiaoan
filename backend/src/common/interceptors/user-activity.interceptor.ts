import { Injectable, NestInterceptor, CallHandler, ExecutionContext } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/users/user.entity';
@Injectable()
export class UserActivityInterceptor implements NestInterceptor {
  private readonly ACTIVITY_THROTTLE_MS = 5 * 60 * 1000;

  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler) {
    const req = context.switchToHttp().getRequest();
    const user = req.user;
  
    // ❌ BỎ QUA request chỉ đọc
    const method = req.method;
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      return next.handle();
    }
  
    if (user?.id) {
      setImmediate(async () => {
        try {
          await this.userRepo.update(user.id, {
            lastActiveAt: new Date(),
          });
        } catch {}
      });
    }
  
    return next.handle();
  }
}

