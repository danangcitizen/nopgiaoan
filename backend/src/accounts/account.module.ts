import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AccountService } from "./account.service";
import { AccountController } from "./account.controller";
import { Account } from "./account.entity";
import { User } from "src/users/user.entity";
import { Position } from "src/positions/position.entity";
import { Unit } from "src/units/unit.entity";

@Module({
  imports: [TypeOrmModule.forFeature([Account, User, Position, Unit])],
  controllers: [AccountController],
  providers: [AccountService],
  exports: [AccountService], // Xuất ra ngoài nếu module khác cần gọi dùng chung
})
export class AccountModule {}
