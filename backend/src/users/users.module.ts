import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UsersService } from './users.service';
import { Unit } from 'src/units/unit.entity';


@Module({
imports: [TypeOrmModule.forFeature([User,Unit])],
providers: [UsersService],
exports: [UsersService],
})
export class UsersModule {}


