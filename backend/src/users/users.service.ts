import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcryptjs';
import { Unit } from 'src/units/unit.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>, 

    @InjectRepository(Unit)   
  private unitRepo: Repository<Unit>,
  ) {}

 public async seedAccountsForUnits() {
  const units = await this.unitRepo.find({
    order: { id: 'ASC' },
  });

  if (!units.length) {
    console.log("⚠️ Không có đơn vị nào trong bảng units.");
    return;
  }

  for (const u of units) {
    let username = '';

    // Lữ đoàn
    if (u.type === 'LU_DOAN') {
      username = 'ludoan575';
    }

    // Tiểu đoàn
    else if (u.type === 'TIEU_DOAN') {
      const tdIndex = u.id - 1; // id=2 → index=1
      username = `tieudoan${tdIndex}`;
    }

    // Đại đội (C1 → C9)
    else if (u.type === 'DAI_DOI') {
      const cIndex = u.id - 4; // id=5 → C1
      username = `daidoi${cIndex}`;
    }

    // Trung đội (1 → 27)
    else if (u.type === 'TRUNG_DOI') {
      const bIndex = u.id - 13; // id=14 → B1
      username = `trungdoi${bIndex}`;
    }

    // Kiểm tra trùng
    const existed = await this.userRepo.findOne({ where: { username } });
    if (existed) {
      console.log(`⏭️ Bỏ qua ${username} (đã tồn tại)`);
      continue;
    }

    const hashed = await bcrypt.hash("123456", 10);

    const role =
      u.type === 'LU_DOAN' ? 'ADMIN' :
      u.type === 'TIEU_DOAN' ? 'MOD' : 'USER';

    const user = this.userRepo.create({
      username,
      password: hashed,
      role,
      unitId: u.id,
    });

    await this.userRepo.save(user);
  }

}
async findByUnitId(unitId: number) {
  return this.userRepo.find({
    where: {
      unit: { id: unitId },
    },
  });
}





  // Tạo user 
  async create(dto: CreateUserDto) {
    const exists = await this.userRepo.findOne({ where: { username: dto.username } });
    if (exists) throw new BadRequestException('Username đã tồn tại');

    const hashed = await bcrypt.hash(dto.password, 10);
    const user = this.userRepo.create({
      username: dto.username,
      password: hashed,
      role: dto.role || 'USER',
      unitId: dto.unitId,
    });

    return this.userRepo.save(user);
  }

  
// Trong file xử lý API lấy danh sách user ở backend
async findAll() {
  return await this.userRepo.find({
    // 🔥 BẮT BUỘC: Phải điền chính xác tên thuộc tính đã khai báo trong user.entity.ts
    relations: ['unit', 'digitalSignature'], 
    order: { id: 'ASC' }
  });
}

  // Lấy 1 user theo id
  async findOne(id: number) {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: ['unit'],
    });

    if (!user) throw new NotFoundException('User không tồn tại');
    return user;
  }

  // Update user
  async update(id: number, dto: UpdateUserDto) {
    const user = await this.findOne(id);

    if (dto.password) {
      dto.password = await bcrypt.hash(dto.password, 10);
    }

    Object.assign(user, dto);

    return this.userRepo.save(user);
  }

  // Xóa user
  async remove(id: number) {
    const user = await this.findOne(id);
    return this.userRepo.remove(user);
  }
}
