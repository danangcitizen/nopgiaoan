import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Unit } from './unit.entity';
import { UnitsService } from './units.service';
import { UnitsController } from './units.controller';
import { User } from 'src/users/user.entity';


@Module({
imports: [TypeOrmModule.forFeature([Unit,User])],
providers: [UnitsService],
controllers: [UnitsController],
exports: [UnitsService],
})
export class UnitsModule {}