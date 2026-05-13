import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { ConfigService } from "@nestjs/config";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "src/users/user.entity";
import { Repository } from "typeorm";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(User)
    private readonly repo: Repository<User>
  ) {
    const secret = configService.get<string>("JWT_SECRET");

    if (!secret) {
      throw new Error("JWT_SECRET is not set in .env");
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  async validate(payload: any) {
    // 🔥 1️⃣ CHẶN REFRESH TOKEN
    if (payload.tokenType === "refresh") {
      throw new UnauthorizedException(
        "Không được dùng refresh token để truy cập API"
      );
    }

    const user = await this.repo.findOne({
      where: { id: payload.sub },
      relations: ["unit"],
    });

    if (!user) {
      throw new UnauthorizedException("User không tồn tại");
    }

    if (!user.unit) {
      throw new UnauthorizedException("User không thuộc đơn vị nào");
    }

    // 🔥 2️⃣ TRẢ ĐỦ THÔNG TIN CHO GUARD & CONTROLLER
    return {
      id: user.id,
      username: user.username,
      role: user.role,
      unitId: user.unitId,

      unitType: user.unit.type,
      unitName: user.unit.name,

      // QUAN TRỌNG CHO ForceChangePasswordGuard
      forceChangePassword: user.forceChangePassword,
    };
  }
}
