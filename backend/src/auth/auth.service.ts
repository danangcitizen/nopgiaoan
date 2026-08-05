import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { ChangePasswordDto, LoginDto, RegisterDto } from "./auth.dto";
import { IsNull, Not, Repository } from "typeorm";
import { JwtService } from "@nestjs/jwt";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "src/users/user.entity";
import * as bcrypt from "bcryptjs";
import { AuditLog } from "../audit-logs/AuditLog.entity";
import { AuditAction } from "src/audit-logs/audit-action.enum";

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    private jwt: JwtService,
    @InjectRepository(AuditLog)
    private readonly auditLogRepo: Repository<AuditLog>
  ) {}

  async register(dto: RegisterDto) {
    const exists = await this.userRepo.findOne({
      where: { username: dto.username },
    });

    if (exists) throw new BadRequestException("Username đã tồn tại");

    const hashed = await bcrypt.hash(dto.password, 10);

    const user = this.userRepo.create({
      username: dto.username,
      password: hashed,
      role: dto.role ?? "USER",
      unitId: dto.unitId, // nếu có đơn vị
    });

    await this.userRepo.save(user);

    return {
      message: "Đăng ký thành công",
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
      },
    };
  }

  async verifyUser(dto: LoginDto): Promise<User> {
    const user = await this.userRepo.findOne({
      where: { username: dto.username },
      relations: ["unit"], // để có unitName, unitType
    });

    if (!user) {
      throw new UnauthorizedException("Sai username hoặc password");
    }

    // So sánh mật khẩu đã hash
    const match = await bcrypt.compare(dto.password, user.password);
    if (!match) {
      throw new UnauthorizedException("Sai username hoặc password");
    }

    return user;
  }

  //
  async refreshToken(token: string) {
    try {
      const payload = this.jwt.verify(token);

      if (payload.tokenType !== "refresh") {
        throw new UnauthorizedException();
      }

      const user = await this.userRepo.findOne({
        where: { id: payload.sub, refreshToken: token },
        relations: ["unit"],
      });

      if (!user) throw new UnauthorizedException();

      const newAccessToken = this.jwt.sign({
        sub: user.id,
        username: user.username,
        role: user.role,
        unitId: user.unitId,
        unitName: user.unit?.name,
        unitType: user.unit?.type,
        forceChangePassword: user.forceChangePassword,
        tokenType: "access",
      });

      return { accessToken: newAccessToken };
    } catch {
      throw new UnauthorizedException("Refresh token không hợp lệ");
    }
  }

  async login(user: User, req: any) {
    const defaultPassword = "123456";
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);
    
    try {
      const fullUser = await this.userRepo.findOne({
        where: { id: user.id },
        relations: ["unit"],
      });

      if (!fullUser) {
        throw new UnauthorizedException("User không tồn tại");
      }

      const ip = req?.headers?.["x-forwarded-for"] ?? req?.socket?.remoteAddress ?? "unknown";

      const basePayload = {
        sub: fullUser.id,
        username: fullUser.username,
        role: fullUser.role,
        unitId: fullUser.unitId,
        unitName: fullUser.unit?.name,
        unitType: fullUser.unit?.type,
        forceChangePassword: fullUser.forceChangePassword,
      };

      const accessToken = this.jwt.sign({ ...basePayload, tokenType: "access" }, { expiresIn: "15m" });

      const refreshToken = this.jwt.sign({ sub: fullUser.id, tokenType: "refresh" }, { expiresIn: "30d" });
      await this.userRepo.update(fullUser.id, {
        refreshToken,
        lastLoginAt: new Date(),
        lastActiveAt: new Date(),
        lastLoginIp: ip,
      });

      return {
        accessToken,
        refreshToken,

        user: {
          id: fullUser.id,
          username: fullUser.username,
          role: fullUser.role,
          unitId: fullUser.unitId,
          unitName: fullUser.unit?.name,
          unitType: fullUser.unit?.type,
          forceChangePassword: fullUser.forceChangePassword,
        },
      };
    } catch (err) {
      console.error("🔥 LOGIN ERROR STACK:", err);
      throw err;
    }
  }

  logout(userId: number) {
    return this.userRepo.update(
      { id: userId }, // where
      { refreshToken: null } // data update
    );
  }
  async changePassword(userId: number, dto: ChangePasswordDto) {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      //relations: ["unit"],
    });

    if (!user) throw new NotFoundException();

    const isMatch = await bcrypt.compare(dto.oldPassword, user.password);
    if (!isMatch) throw new BadRequestException("Sai mật khẩu cũ");

    user.password = await bcrypt.hash(dto.newPassword, 10);
    user.forceChangePassword = false;
    user.lastPasswordChangeAt = new Date();

    await this.userRepo.save(user);

    const accessToken = this.jwt.sign({
      sub: user.id,
      username: user.username,
      role: user.role,
      unitId: user.unitId,
      unitName: user.unit?.name,
      unitType: user.unit?.type,
      forceChangePassword: false,
      tokenType: "access",
    });

    return {
      message: "Đổi mật khẩu thành công",
      accessToken,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        unitId: user.unitId,
        unitName: user.unit?.name,
        unitType: user.unit?.type,
      },
    };
  }
  async findAll() {
    try {
      const users = await this.userRepo.find({
        // 🔐 Tự động thực hiện LEFT JOIN lấy thông tin đơn vị và chữ ký số
        relations: ["unit", "digitalSignature"],

        // 🛡️ BẢO MẬT: Chỉ định các trường cần lấy, loại bỏ hoàn toàn 'password' và 'refreshToken'
        select: {
          id: true,
          username: true,
          fullName: true,
          role: true,
          rank: true,
          lastLoginAt: true,
          lastLoginIp: true,
          unitId: true,
          lastActiveAt: true,
          unit: {
            id: true,
            name: true,
          },
          digitalSignature: {
            id: true,
            imagePath: true,
            createdAt: true,
            pinHash: true, // Lấy ra để check dữ liệu ở tầng dưới
            mustChangePin: true,
          },
        },
        order: {
          id: "ASC", // Sắp xếp theo ID tăng dần giúp danh sách hiển thị ổn định
        },
      });

      // 🌟 Map lại dữ liệu: Giấu pinHash, trả về trạng thái hasPin và mustChangePin tường minh
      return users.map((user) => {
        // Nếu user không có chữ ký số (digitalSignature = null)
        if (!user.digitalSignature) {
          return {
            ...user,
            digitalSignature: null,
            hasPin: false,
            mustChangePin: false,
          };
        }

        // Nếu có chữ ký số, bóc tách để giấu pinHash đi
        const { pinHash, mustChangePin, ...safeSignature } = user.digitalSignature;

        return {
          ...user,
          digitalSignature: safeSignature,
          hasPin: !!pinHash, // Trả về true nếu đã cài PIN, false nếu chưa
          mustChangePin: !!mustChangePin, // Ép kiểu về boolean an toàn (Sửa lỗi cú pháp trống ở đây)
        };
      });
    } catch (error) {
      // Ghi nhận lỗi thực tế ra Terminal Backend để dễ theo dõi
      console.error("Lỗi xảy ra tại hàm AuthService.findAll:", error.message);

      // Ném lỗi 500 có kiểm soát về Client kèm thông báo sạch
      throw new InternalServerErrorException("Hệ thống gặp sự cố khi tải danh sách tài khoản.");
    }
  }

  async getActiveUsers() {
    return this.userRepo.find({
      where: {
        lastLoginAt: Not(IsNull()),
      },
      order: {
        lastLoginAt: "DESC",
      },
      relations: ["unit"],
      select: {
        id: true,
        username: true,
        role: true,
        lastLoginAt: true,
        lastActiveAt: true,
        unit: {
          name: true,
        },
      },
    });
  }

  async getSecurity(userId: number) {
    const user = await this.userRepo.findOne({
      where: { id: userId },
    });

    return {
      lastLoginAt: user!.lastLoginAt,
      lastLoginIp: user!.lastLoginIp,
      lastPasswordChangeAt: user!.lastPasswordChangeAt,
    };
  }
  async logoutAll(userId: number) {
    await this.userRepo.update({ id: userId }, { refreshToken: null });
    return { message: "Đã đăng xuất khỏi tất cả thiết bị" };
  }

  async resetPassword(userId: number, admin: { id: number; username: string }, meta: { ip: string; userAgent?: string }) {
    const user = await this.userRepo.findOne({ where: { id: userId } });

    if (!user) {
      throw new BadRequestException("Người dùng không tồn tại");
    }

    const defaultPassword = "123456";
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);

    await this.userRepo.update(userId, {
      password: hashedPassword,
      forceChangePassword: true,
      lastPasswordChangeAt: null,
    });

    await this.auditLogRepo.save({
      action: AuditAction.RESET_PASSWORD,
      adminId: admin.id,
      targetUserId: user.id,
      description: `Admin ${admin.username} reset mật khẩu cho ${user.username}`,
      ipAddress: meta.ip,
      userAgent: meta.userAgent,
      createdAt: new Date(), // 👈 thêm
    });

    return {
      message: "Đã reset mật khẩu về mặc định",
      defaultPassword,
    };
  }
  // async findMyResetLogs(userId: number) {
  //   return this.auditLogRepo.find({
  //     where: [
  //       {
  //         action: "RESET_PASSWORD",
  //         targetUserId: userId,
  //       },
  //       {
  //         action: "RESET_PASSWORD",
  //         adminId: userId,
  //       },
  //     ],
  //     order: { createdAt: "DESC" },
  //     take: 20,
  //     select: ["id", "action", "description", "createdAt"],
  //   });
  // }

  async findMyResetLogs(adminId: number) {
    return this.auditLogRepo.find({
      where: { adminId },
      select: ["id", "action", "description", "createdAt"],
      order: { createdAt: "DESC" },
    });
  }
}
