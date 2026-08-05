import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PositionService } from './position.service';
import { PositionController } from './position.controller';
import { Position } from './position.entity';
import { Account } from 'src/accounts/account.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Position, Account])],
  controllers: [PositionController],
  providers: [PositionService],
  exports: [PositionService], // Rất quan trọng nếu module Account cần inject để kiểm tra ràng buộc sau này
})
export class PositionModule {}