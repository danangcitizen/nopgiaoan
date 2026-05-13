import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

@Injectable()
export class ForceChangePasswordGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const url: string = req.originalUrl || '';

    // 1️⃣ API cho phép khi forceChangePassword = true
    const allow = [
      '/api/auth/login',
      '/api/auth/refresh',
      '/api/auth/change-password',
      '/api/auth/me',
      '/api/auth/security',
      '/api/notifications',
    ];

    if (allow.some(p => url.startsWith(p))) {
      return true;
    }

    // 2️⃣ Chưa login
    if (!req.user) return true;

    // 3️⃣ Không bị ép đổi mật khẩu
    if (!req.user.forceChangePassword) return true;

    // 4️⃣ Còn lại → chặn
    throw new ForbiddenException(
      'Bạn phải đổi mật khẩu trước khi sử dụng hệ thống',
    );
  }
}
