import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DigitalSignature } from './digital-signature.entity';
import * as fs from 'fs';
import * as path from 'path';

// Hàm kiểm tra và tạo thư mục
const uploadDir = path.join(process.cwd(), 'uploads/signatures');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}


@Injectable()
export class DigitalSignaturesService {
  // ✅ Khai báo logger để hết lỗi ts(2339)
  private readonly logger = new Logger(DigitalSignaturesService.name);

  constructor(
    @InjectRepository(DigitalSignature)
    private signatureRepo: Repository<DigitalSignature>,
  ) {}

  async createOrUpdateSignature(userIdRaw: string, file: Express.Multer.File) {
    const userId = parseInt(userIdRaw, 10);
    if (isNaN(userId)) throw new BadRequestException('ID người dùng không hợp lệ');

    // Lấy đuôi file gốc (ví dụ: .jpg, .png, .jpeg)
    const fileExt = path.extname(file.originalname) || '.png';
    // Tạo tên file: user_12_sig_1715096733.png
    const fileNameToSave = `user_${userId}_sig_${Date.now()}${fileExt}`;    
    const uploadDir = 'uploads/signatures';
    const relativePath = path.join(uploadDir, fileNameToSave).replace(/\\/g, '/');
    const fullPath = path.join(process.cwd(), relativePath);

    this.logger.log(`[Signature] Đang xử lý cấp phát cho User: ${userId}`);

    try {
      // 1. Đảm bảo thư mục tồn tại
      const dir = path.dirname(fullPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      // 2. Kiểm tra xem User đã có chữ ký chưa
      const existingSig = await this.signatureRepo.findOne({ where: { userId } });

      // 3. Ghi file mới từ buffer
      fs.writeFileSync(fullPath, file.buffer);

      if (existingSig) {
        // 4. Xóa file vật lý cũ để giải phóng ổ cứng
        const oldPath = path.join(process.cwd(), existingSig.signatureUrl);
        if (fs.existsSync(oldPath)) {
          try { fs.unlinkSync(oldPath); } catch (e) {
            this.logger.warn(`Không thể xóa file cũ: ${oldPath}`);
          }
        }

        // Cập nhật Database
        existingSig.signatureUrl = relativePath;
        existingSig.isActive = true;
        existingSig.updatedAt = new Date();
        const updated = await this.signatureRepo.save(existingSig);

        return {
          success: true,
          message: "✅ Đã cập nhật chữ ký số mới.",
          data: updated
        };
      }

      // 5. Nếu chưa có thì tạo mới hoàn toàn
      const newSig = this.signatureRepo.create({
        userId,
        signatureUrl: relativePath,
        isActive: true,
      });
      const saved = await this.signatureRepo.save(newSig);

      return {
        success: true,
        message: "✅ Cấp phát chữ ký số thành công.",
        data: saved
      };

    } catch (err) {
      this.logger.error(`[Signature Error] ${err.message}`);
      throw new BadRequestException('Lỗi trong quá trình lưu trữ tệp tin.');
    }
  }
  /**
   * Hàm giải quyết lỗi ts(2339): Cập nhật trạng thái chữ ký
   */
  async updateStatus(id: number, isActive: boolean) {
    const signature = await this.signatureRepo.findOne({ where: { id } });
    
    if (!signature) {
      throw new NotFoundException(`Không tìm thấy chữ ký có ID ${id}`);
    }

    signature.isActive = isActive;
    return this.signatureRepo.save(signature);
  }

  /**
   * Tìm chữ ký đang hoạt động của người dùng (Dùng cho logic phê duyệt giáo án)
   */
  async findActiveSignatureByUserId(userId: number) {
    return this.signatureRepo.findOne({ 
      where: { userId, isActive: true } 
    });
  }
}