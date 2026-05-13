import {
  Controller,
  Post,
  Body,
  Get,
  Req,
  UnauthorizedException,
  Patch,
  Param,
  BadRequestException,
  Ip,
  Headers,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import { RegisterDto, LoginDto, ChangePasswordDto } from "./auth.dto";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { JwtAuthGuard } from "./Guard/jwt-auth.guard";
import { Public } from "./decorators/public.decorator";
import { Roles } from "./decorators/roles.decorator";
import { CurrentUser } from "src/users/decorator/current-user.decorator";
import { UserActivityInterceptor } from "src/common/interceptors/user-activity.interceptor";

@ApiTags("Auth")
// @UseInterceptors(UserActivityInterceptor)
@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // =========================
  // 🔓 REGISTER
  // =========================
  @Public()
  @Post("register")
  @ApiOperation({ summary: "Đăng ký tài khoản mới" })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  // =========================
  // 🔓 LOGIN
  // =========================
  @Public()
  @Post("login")
  @ApiOperation({ summary: "Đăng nhập" })
  async login(@Body() dto: LoginDto, @Req() req: any) {
    
  const user = await this.authService.verifyUser(dto);
  return this.authService.login(user, {
    headers: req.headers ?? {},
    socket: req.socket ?? {},
  });
}

  // =========================
  // 🔁 REFRESH TOKEN
  // =========================
  @Public()
  @Post("refresh")
  refresh(@Body("refreshToken") refreshToken: string) {
    if (!refreshToken) {
      throw new UnauthorizedException("Thiếu refresh token");
    }
    return this.authService.refreshToken(refreshToken);
  }

  // =========================
  // 🔒 LOGOUT
  // =========================
  @UseGuards(JwtAuthGuard)
  @Post("logout")
  logout(@Req() req) {
    return this.authService.logout(req.user.id);
  }

  // =========================
  // 🔒 LOGOUT ALL DEVICES
  // =========================
  @UseGuards(JwtAuthGuard)
  @Post("logout-all")
  logoutAll(@Req() req) {
    return this.authService.logoutAll(req.user.id);
  }

  // =========================
  // 👤 ME
  // =========================
  @ApiBearerAuth("jwt")
  @UseGuards(JwtAuthGuard)
  @Get("me")
  getProfile(@Req() req) {
    const me = req.user;
    return me;
  }

  // =========================
  // 🔐 SECURITY INFO
  // =========================
  @UseGuards(JwtAuthGuard)
  @Get("security")
  getSecurity(@Req() req) {
    return this.authService.getSecurity(req.user.id);
  }

  // =========================
  // 🔐 CHANGE PASSWORD
  // =========================
  @UseGuards(JwtAuthGuard)
  @Post("change-password")
  changePassword(@Req() req, @Body() dto: ChangePasswordDto) {
    return this.authService.changePassword(req.user.id, dto);
  }

  // =========================
  // 👥 ACTIVE USERS
  // =========================
  @UseGuards(JwtAuthGuard)
  @Roles("ADMIN", "LUDOAN", "TIEUDOAN", "DAI_DOI", "TRUNG_DOI")
  @Get("active")
  getActive() {
    return this.authService.getActiveUsers();
  }

  // =========================
  // 👥 GET ALL USERS (ADMIN)
  // =========================
  @UseGuards(JwtAuthGuard)
  @Roles("ADMIN")
  @Get("getAll")
  findAll() {
    return this.authService.findAll();
  }

  // =========================
  // 🔁 RESET PASSWORD (ADMIN)
  // =========================
  @UseGuards(JwtAuthGuard)
  @Roles("ADMIN")
  @Patch(":id/reset-password")
  resetPassword(
    @Param("id") id: number,
    @CurrentUser() admin,
    @Ip() ip: string,
    @Headers("user-agent") userAgent: string
  ) {
    if (admin.id === Number(id)) {
      throw new BadRequestException("Không thể reset mật khẩu chính mình");
    }

    return this.authService.resetPassword(Number(id), admin, {
      ip,
      userAgent,
    });
  }

  // =========================
  // 📜 MY RESET LOGS
  // =========================
  @UseGuards(JwtAuthGuard)
  @Get("getMyLogs")
  getMyLogs(@Req() req: any) {
    return this.authService.findMyResetLogs(req.user.id);
  }
}
