import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Unit, UnitType } from './unit.entity';
import { DataSource } from "typeorm";
import * as bcrypt from "bcrypt";
import { AuditLog } from 'src/audit-logs/AuditLogentity';
import { AuditAction } from 'src/audit-logs/audit-action.enum';
import { User } from 'src/users/user.entity';
import { CreateUnitDto } from './dto/create-unit.dto';
import { log } from 'console';

@Injectable()
export class UnitsService {
  constructor(
    @InjectRepository(Unit)
    private repo: Repository<Unit>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private dataSource: DataSource,
  ) {}

  async findOne(id: number) {
    const unit = await this.repo.findOne({
      where: { id },
      relations: ['parent', 'children'],
    });

    if (!unit) {
      throw new NotFoundException(`Đơn vị ID ${id} không tồn tại`);
    }

    return unit;
  }

  async getTree() {
  const units = await this.repo.find();

  const map = new Map<number, any>();
  const roots: any[] = [];
  // Tạo map
  units.forEach(u => map.set(u.id, { ...u, children: [] }));

  // Build cây
  map.forEach(node => {
    if (node.parentId == null) {
      roots.push(node);
    } else {
      const parent = map.get(node.parentId);
      if (parent) parent.children.push(node);
    }
  });

  return roots;
}

  findAll() {
    return this.repo.find({ relations: ['parent'] });
  }
  // units.service.ts
async findByTypeAndParent(type: UnitType, parentId: number) {
  return this.repo.find({
    where: {
      type,
      parentId,
    },
    order: { name: "ASC" },
  });
}


  async getChildrenUnits(parentId: number, type?: string) {
  // 1) Lấy cấp dưới trực tiếp
  const direct = await this.repo.find({
    where: { parentId },
    order: { id: 'ASC' },
  });

  // Nếu không phải Lữ đoàn → trả về cấp dưới trực tiếp
  if (type !== "LU_DOAN") {
    return direct;
  }

  // 2) Nếu là LỮ ĐOÀN → lấy TIỂU ĐOÀN + ĐẠI ĐỘI

  // Lấy id các Tiểu đoàn
  const tieuDoanIds = direct.map(u => u.id);

  if (tieuDoanIds.length === 0) return direct; // không có Tiểu đoàn nào

  // Query Đại đội thuộc các Tiểu đoàn
  const daiDoi = await this.repo.find({
    where: { parentId: In(tieuDoanIds) },
    order: { id: 'ASC' }
  });

  // Gộp lại: Tiểu đoàn + Đại đội
  return [...direct, ...daiDoi];
}
async swapUnits(
  unitAId: number,
  unitBId: number,
  user: any,
  req: any,
) {
  if (unitAId === unitBId) {
    throw new BadRequestException("Hai đơn vị không được trùng nhau");
  }

  return this.dataSource.transaction(async (manager) => {
    const unitRepo = manager.getRepository(Unit);
    const auditRepo = manager.getRepository(AuditLog);

    const unitA = await unitRepo.findOne({ where: { id: unitAId } });
    const unitB = await unitRepo.findOne({ where: { id: unitBId } });

    if (!unitA || !unitB) {
      throw new NotFoundException("Không tìm thấy đơn vị");
    }

    // 🔒 Cùng cấp
    if (unitA.type !== unitB.type) {
      throw new BadRequestException(
        "Chỉ được hoán đổi các đơn vị cùng cấp"
      );
    }

    // 🔒 Chỉ Đại đội / Trung đội
    if (
      unitA.type !== UnitType.DAI_DOI &&
      unitA.type !== UnitType.TRUNG_DOI
    ) {
      throw new BadRequestException(
        "Chỉ được hoán đổi Đại đội hoặc Trung đội"
      );
    }

    // 🔁 SWAP parentId
    const tempParentId = unitA.parentId;
    unitA.parentId = unitB.parentId;
    unitB.parentId = tempParentId;

    await unitRepo.save([unitA, unitB]);

    // 📝 GHI NHẬT KÝ (DÙNG CHUNG AUDIT LOG)
    await auditRepo.save({
      action: AuditAction.SWAP_UNIT,
      adminId: user.id,
      targetUserId: null,
      description: `Hoán đổi ${unitA.name} (ID:${unitA.id}) ↔ ${unitB.name} (ID:${unitB.id})`,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"],
    });

    return {
      message: "Hoán đổi đơn vị thành công",
    };
  });
}
async getUnitLogs() {
  return this.dataSource
    .getRepository(AuditLog)
    .find({
      where: {
        action: In([
          AuditAction.SWAP_UNIT,    // 🔁 hoán đổi
          AuditAction.DELETE_USER,  // ❌ xoá Trung đội
          AuditAction.CREATE_USER,  // ➕ thêm Trung đội (nếu có)
        ]),
      },
      order: { createdAt: "DESC" },
    });
}



  
async findByType(type: string): Promise<Unit[]> { // Đảm bảo trả về mảng Unit
  const unitType = UnitType[type as keyof typeof UnitType];

  if (!unitType) {
    throw new BadRequestException("Loại đơn vị không hợp lệ");
  }

  // Sử dụng find thay vì findOne để lấy toàn bộ danh sách các đơn vị cùng loại
  return this.repo.find({
    where: { type: unitType },
  });
}
async create(dto: CreateUnitDto, admin: any, req: any) {
  return this.dataSource.transaction(async (manager) => {
    /* ================= 1️⃣ KIỂM TRA ĐƠN VỊ CHA & PHÂN CẤP ================= */
    const parent = await manager.findOne(Unit, { where: { id: dto.parentId } });

    if (!parent) {
      throw new BadRequestException(`ID đơn vị cha ${dto.parentId} không tồn tại!`);
    }

    // Đảm bảo có type, nếu không có mặc định là TRUNG_DOI
    const currentType = dto.type || UnitType.TRUNG_DOI;
    const parentTypeStr = String(parent.type).toUpperCase().trim();

    const rules = {
      [UnitType.TRUNG_DOI]: "DAI_DOI",
      [UnitType.DAI_DOI]: "TIEU_DOAN",
      [UnitType.TIEU_DOAN]: "LU_DOAN",
    };

    if (parentTypeStr !== rules[currentType]) {
      throw new BadRequestException(
        `Lỗi phân cấp: Không thể thêm ${currentType} vào ${parentTypeStr}. ` +
        `Yêu cầu: ${currentType} phải thuộc ${rules[currentType]}`
      );
    }

    /* ================= 2️⃣ KIỂM TRA TRÙNG TÊN TRONG CÙNG CẤP ================= */
    const existed = await manager.findOne(Unit, {
      where: {
        name: dto.name.trim(),
        parentId: parent.id,
        type: currentType, // ✅ Dùng biến currentType linh hoạt
      },
    });

    if (existed) {
      throw new BadRequestException(
        `${currentType} "${dto.name}" đã tồn tại trong ${parent.name}`
      );
    }

    /* ================= 3️⃣ TẠO ĐƠN VỊ MỚI ================= */
    const newUnit = manager.create(Unit, {
      name: dto.name.trim(),
      type: currentType, // ✅ Lưu đúng loại đơn vị gửi lên
      parent,
    });
    await manager.save(newUnit);

    /* ================= 4️⃣ SINH USERNAME & CHECK TRÙNG ================= */
    const username = dto.name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/\s+/g, "");

    const existedUser = await manager.findOne(User, { where: { username } });

    if (existedUser) {
      throw new BadRequestException(`Tên đăng nhập "${username}" đã tồn tại trên hệ thống!`);
    }

    /* ================= 5️⃣ TẠO USER CHO ĐƠN VỊ ================= */
    const rawPassword = "123456";
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const user = manager.create(User, {
      username,
      password: hashedPassword,
      role: "USER",
      unitId: newUnit.id,
      forceChangePassword: true,
    });
    await manager.save(user);

    /* ================= 6️⃣ GHI AUDIT LOG ================= */
    await manager.save(AuditLog, {
      action: AuditAction.CREATE_USER,
      adminId: admin.id,
      targetUserId: user.id,
      description: `Admin tạo ${currentType}: ${newUnit.name} thuộc ${parent.name}`,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"],
    });

    return {
      unit: newUnit,
      account: { username, defaultPassword: rawPassword },
    };
  });
}


async deletePlatoon(platoonId: number, admin: any, req: any) {
  return this.dataSource.transaction(async (manager) => {
    // 1️⃣ Tìm Trung đội
    const platoon = await manager.findOne(Unit, {
      where: { id: platoonId },
      relations: ["parent"],
    });

    if (!platoon) {
      throw new NotFoundException("Không tìm thấy Trung đội");
    }

    if (platoon.type !== UnitType.TRUNG_DOI) {
      throw new BadRequestException("Chỉ được xoá Trung đội");
    }

    // 🔥 2️⃣ CACHE DỮ LIỆU TRƯỚC KHI XOÁ
    const platoonIdCache = platoon.id;
    const platoonName = platoon.name;
    const parentName = platoon.parent?.name;

    // 3️⃣ Tìm account Trung đội
    const user = await manager.findOne(User, {
      where: { unitId: platoon.id },
    });

    const userIdCache = user?.id ?? null;

    // 4️⃣ Xoá account (nếu có)
    if (user) {
      await manager.remove(User, user);
    }

    // 5️⃣ Xoá Trung đội
    await manager.remove(Unit, platoon);

    // 6️⃣ Ghi audit log (DÙNG BIẾN CACHE)
    await manager.save(AuditLog, {
      action: AuditAction.DELETE_USER,
      adminId: admin.id,
      targetUserId: userIdCache,
      description: `Xoá Trung đội ${platoonName} thuộc ${parentName}`,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"],
    });

    return {
      message: "Đã xoá Trung đội và account thành công",
    };
  });
}





}
