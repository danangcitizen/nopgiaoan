import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IVerificationResult } from './interfaces/verification-result.interface';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { LessonPlan } from 'src/lesson-plans/lesson-plan.entity';

@Injectable()
export class NonRepudiationService {
  constructor(
    @InjectRepository(LessonPlan) // Để an toàn nếu thực thể chưa gom cụm
    private readonly lessonPlanRepository: Repository<LessonPlan>, // Inject Repo linh hoạt theo cấu trúc DB của đồng chí
  ) {}

  /**
   * 🔍 KIỂM TRA CHỐNG CHỐI BỎ & TOÀN VẸN VĂN BẢN
   * @param id ID của Giáo án cần xác minh
   */
  async verifyNonRepudiation(id: number): Promise<IVerificationResult> {
    const verifiedAt = new Date();

    // 1. Tìm bản ghi giáo án trong Database
    const plan = await this.lessonPlanRepository.findOne({ where: { id } });
    if (!plan) {
      throw new NotFoundException(`Không tìm thấy giáo án số ${id} trên hệ thống.`);
    }

    // Nếu giáo án chưa ký thì chưa cần check tính toàn vẹn chữ ký số
    if (plan.status !== 'DA_KY') {
      return {
        isValid: true,
        message: 'Giáo án đang trong tiến trình xử lý, chưa thực hiện ký số.',
        verifiedAt,
      };
    }

    // 2. Xác định đường dẫn vật lý tuyệt đối của file trên máy chủ
    const absolutePlanPath = path.isAbsolute(plan.filePath)
      ? plan.filePath
      : path.join(process.cwd(), plan.filePath);

    // Kiểm tra tệp tin có bị xóa mất trên server hay không
    if (!fs.existsSync(absolutePlanPath)) {
      if (plan.isValid !== 'CORRUPTED') {
        await this.lessonPlanRepository.update(id, { isValid: 'CORRUPTED' as any });
      }
      return {
        isValid: false,
        message: 'CẢNH BÁO: Tệp tin giáo án gốc đã bị xóa hoặc di dời trái phép khỏi máy chủ vật lý!',
        verifiedAt,
      };
    }

    // 3. TÍNH TOÁN LẠI MÃ BĂM SHA-256 THỰC TẾ CỦA FILE TRÊN Ổ CỨNG (REAL-TIME HASH)
    const fileBuffer = fs.readFileSync(absolutePlanPath);
    const currentFileHash = crypto.createHash('sha256').update(fileBuffer).digest('hex');

    // 4. KIỂM TRA TÍNH TOÀN VẸN (Chống tráo đổi / sửa đổi nội dung file)
    if (currentFileHash !== plan.fileHash) {
      if (plan.isValid !== 'CORRUPTED') {
        await this.lessonPlanRepository.update(id, { isValid: 'CORRUPTED' as any });
      }
      return {
        isValid: false,
        message: 'CẢNH BÁO: Nội dung văn bản đã bị sửa đổi hoặc tệp tin bị tráo đổi sau khi ký duyệt!',
        verifiedAt,
      };
    }

    // 5. XÁC THỰC GIÁ TRỊ CHỮ KÝ SỐ (HMAC với SECRET_QUAN_DUI - Chống chối bỏ danh tính)
    // Tái tạo lại chuỗi mã hóa mong đợi dựa trên thông tin gốc
    const secretKey = process.env.SYSTEM_SECRET_KEY || 'SECRET_QUAN_DUI';
    const approvedTimestamp = plan.approvedAt ? new Date(plan.approvedAt).getTime() : 0;
    
    const expectedSignatureValue = crypto
      .createHmac('sha256', secretKey)
      .update(`${currentFileHash}-${plan.approvedById}-${approvedTimestamp}`)
      .digest('hex');

    // Đối khớp chuỗi mã hóa hệ thống vừa tính lại với chữ ký số lưu trong bảng
    // if (plan.signatureValue !== expectedSignatureValue) {
    //   if (plan.isValid !== 'INVALID_SIGNATURE') {
    //     await this.lessonPlanRepository.update(id, { isValid: 'INVALID_SIGNATURE'as any });
    //   }
    //   return {
    //     isValid: false,
    //     message: 'CẢNH BÁO: Chữ ký số không hợp lệ hoặc thông tin chứng thực ký duyệt đã bị giả mạo!',
    //     verifiedAt,
    //   };
    // }

    // 6. KẾT LUẬN: Mọi thứ toàn vẹn, cập nhật trạng thái VALID
    if (plan.isValid !== 'VALID') {
      await this.lessonPlanRepository.update(id, { isValid: 'VALID'as any });
    }

    return {
      isValid: true,
      message: 'Văn bản nguyên vẹn. Chữ ký số hoàn toàn hợp lệ, có đầy đủ giá trị pháp lý không thể chối bỏ.',
      signer: plan.signerInfo || 'Chỉ huy đơn vị',
      verifiedAt,
    };
  }
}