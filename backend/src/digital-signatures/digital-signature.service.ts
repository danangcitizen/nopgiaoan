import { BadRequestException, ForbiddenException, Injectable, Logger, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { IsNull, Repository } from "typeorm";
import { DigitalSignature } from "./digital-signature.entity";
import * as fs from "fs";
import * as path from "path";
import * as bcrypt from "bcryptjs";
import { NotificationsService } from "src/notification/notification.service";
import axios from "axios";
import FormData from "form-data";

const uploadDir = path.join(process.cwd(), "uploads/signatures");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const IMAGE_PROCESSOR_URL = process.env.IMAGE_PROCESSOR_URL || "http://127.0.0.1:8002";

@Injectable()
export class DigitalSignaturesService {
  private readonly logger = new Logger(DigitalSignaturesService.name);

  constructor(
    @InjectRepository(DigitalSignature)
    private signatureRepo: Repository<DigitalSignature>,
    private readonly notificationsService: NotificationsService
  ) {}

  async createOrUpdateSignature(
    userIdRaw: string,
    file: Express.Multer.File,
  ) {
    const userId = Number(userIdRaw);
  
    if (isNaN(userId)) {
      throw new BadRequestException("ID người dùng không hợp lệ");
    }
  
    if (!file || !file.mimetype?.startsWith("image/")) {
      throw new BadRequestException(
        "Tệp tải lên phải là ảnh (jpg, png, ...).",
      );
    }
  
    const fileName = `user_${userId}_sig_${Date.now()}.png`;
    const uploadDir = "uploads/signatures";
    const relativePath = path
      .join(uploadDir, fileName)
      .replace(/\\/g, "/");
  
    const fullPath = path.join(process.cwd(), relativePath);
  
    try {
      const dir = path.dirname(fullPath);
  
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
  
      // Xử lý ảnh qua FastAPI
      const processedBuffer = await this.callImageProcessor(file);
  
      fs.writeFileSync(fullPath, processedBuffer);
  
      // Lấy chữ ký hiện tại (chưa bị xóa)
      const currentSignature = await this.signatureRepo.findOne({
        where: {
          userId,
          deletedAt: IsNull(),
        },
        order: {
          createdAt: "DESC",
        },
      });
  
      // Nếu đã có thì soft delete
      if (currentSignature) {
        await this.signatureRepo.softDelete({
          userId,
          deletedAt: IsNull(),
        });
      }
  
      // Nếu là lần đầu thì tạo PIN mặc định
      let defaultPin: string | undefined;
      let pinHash: string | null = null;
      let mustChangePin = false;
  
      if (!currentSignature) {
        defaultPin = "575575";
        pinHash = await bcrypt.hash(defaultPin, 10);
        mustChangePin = true;
      } else {
        // Giữ nguyên PIN của chữ ký trước
        pinHash = currentSignature.pinHash;
        mustChangePin = currentSignature.mustChangePin;
      }
  
      const signature = this.signatureRepo.create({
        userId,
        imagePath: relativePath,
        pinHash,
        mustChangePin,
      });
  
      const saved = await this.signatureRepo.save(signature);
  
      // Chỉ gửi thông báo khi cấp chữ ký lần đầu
      if (defaultPin) {
        try {
          await this.notificationsService.createNotification({
            userId,
            title: "🔑 Yêu cầu đặt lại mã PIN ký số",
            content: `Tài khoản của đồng chí vừa được cấp phát chữ ký số. Mã PIN mặc định là ${defaultPin}. Vui lòng đặt mã PIN cá nhân (6 số) trước khi sử dụng chức năng phê duyệt/ký số.`,
            refType: "DEFAULT_SIGNATURE_PIN_REQUIRED_CHANGED",
            refId: saved.id,
          });
        } catch (e) {
          this.logger.warn(
            `Không gửi được thông báo yêu cầu đổi PIN: ${e.message}`,
          );
        }
      }
  
      return {
        success: true,
        message: currentSignature
          ? "✅ Đã tạo phiên bản chữ ký số mới."
          : "✅ Cấp phát chữ ký số thành công.",
        data: saved,
        ...(defaultPin ? { defaultPin } : {}),
      };
    } catch (err) {
      if (err instanceof BadRequestException) {
        throw err;
      }
  
      this.logger.error(`[Signature Error] ${err.message}`, err.stack);
  
      throw new BadRequestException(
        "Lỗi trong quá trình xử lý hoặc lưu trữ tệp tin chữ ký.",
      );
    }
  }

  /**
   * Gọi sang FastAPI service (image-service) để kiểm tra chất lượng + tách nền ảnh chữ ký.
   * FastAPI trả về PNG (RGBA) trực tiếp trong body nếu thành công,
   * hoặc JSON { detail: "..." } với status 400 nếu ảnh không đạt chất lượng.
   */
  private async callImageProcessor(file: Express.Multer.File): Promise<Buffer> {
    const form = new FormData();
    form.append("file", file.buffer, {
      filename: file.originalname || "signature.png",
      contentType: file.mimetype,
    });

    try {
      const response = await axios.post(`${IMAGE_PROCESSOR_URL}/api/v1/signature/process`, form, {
        headers: form.getHeaders(),
        responseType: "arraybuffer",
        timeout: 15000,
      });

      return Buffer.from(response.data);
    } catch (err: any) {
      if (err.response?.status === 400) {
        let detail = "Ảnh chữ ký không đạt yêu cầu.";
        try {
          const parsed = JSON.parse(Buffer.from(err.response.data).toString("utf-8"));
          detail = parsed.detail || detail;
        } catch {
          // giữ message mặc định nếu parse lỗi
        }
        throw new BadRequestException(`⚠️ ${detail}`);
      }

      this.logger.error(`[ImageProcessor Error] ${err.message}`);
      throw new BadRequestException("Không thể kết nối đến dịch vụ xử lý ảnh. Vui lòng thử lại sau ít phút.");
    }
  }

  async findByUserId(userId: number) {
    return this.signatureRepo.findOne({ where: { userId } });
  }

  async getMySigInfo(userId: number) {
    // 1. Tìm kiếm bản ghi chữ ký số của user
    const signature = await this.signatureRepo.findOne({
      where: { 
        userId,
        // Nếu dùng IsNull() của TypeORM cho soft delete (nếu không dùng SoftDelete mặc định của TypeORM)
        deletedAt: IsNull() 
      },
      // Không select pinHash trực tiếp để trả về client
      select: { 
        id: true, 
        userId: true, 
        imagePath: true, 
        mustChangePin: true 
      },
    });
  
    // 2. Nếu không tìm thấy cấu hình chữ ký nào
    if (!signature) {
      return {
        hasSignature: false,
        hasPin: false,
        hasImage: false,
        mustChangePin: false,
      };
    }
  
    // 3. Chuẩn hóa dữ liệu trả về an toàn cho Frontend
    return {
      hasSignature: true,
      id: signature.id,
      userId: signature.userId,
      imagePath: signature.imagePath,
      mustChangePin: signature.mustChangePin,
      // Trả về cờ true/false thay vì chuỗi hash bí mật
      hasPin: !!signature.imagePath, // Hoặc nếu trong DB gốc có pinHash thì kiểm tra sự tồn tại của nó trước đó
    };
  }
  
  async setFirstPin(userId: number) {
    const signature = await this.signatureRepo.findOne({
      where: { userId },
    });

    if (!signature) {
      throw new NotFoundException("Chưa thiết lập chữ ký số.");
    }

    // Nếu đã có PIN thì không cho tạo lại
    if (signature.pinHash) {
      throw new BadRequestException("Tài khoản đã thiết lập mã PIN.");
    }

    signature.pinHash = await bcrypt.hash("575575", 10);
    signature.mustChangePin = true;
    const saved = await this.signatureRepo.save(signature);

    try {
      await this.notificationsService.createNotification({
        userId,
        title: "✅ Đã tạo mặc định mã PIN ký số",
        content: "Mã PIN ký số của đồng chí lầm đầu là 575575. Vui lòng ghi nhớ và không chia sẻ mã PIN với người khác.",
        refType: "SIGNATURE_PIN_FIRST",
        refId: saved.id,
      });
    } catch (notifyError) {
      this.logger.warn(`Không gửi được thông báo tạo PIN mặc định: ${notifyError.message}`);
    }

    return saved;
  }

  // 🆕 Lấy thông tin trạng thái PIN (KHÔNG trả pinHash gốc ra ngoài)
  async getPinInfo(userId: number) {
    const record = await this.signatureRepo.findOne({ where: { userId } });

    return {
      hasSignature: !!record,
      hasPinSet: !!record?.pinHash,
      mustChangePin: record?.mustChangePin ?? false,
      pinUpdatedAt: record?.updatedAt ?? null,
      imagePath: record?.imagePath ?? "",
    };
  }

  async findWithPinHashByUserId(userId: number) {
    return this.signatureRepo.findOne({
      where: { userId },
      select: { id: true, userId: true, pinHash: true, imagePath: true, mustChangePin: true },
    });
  }

  async findOne(options: any) {
    return this.signatureRepo.findOne(options);
  }

  async setPin(userId: number, rawPin: string) {
    const sig = await this.signatureRepo.findOne({ where: { userId } });
    if (!sig) throw new NotFoundException("Chưa có chữ ký số, vui lòng cấp phát chữ ký trước.");

    sig.pinHash = await bcrypt.hash(rawPin, 10);
    sig.mustChangePin = false;
    const saved = await this.signatureRepo.save(sig);

    try {
      await this.notificationsService.createNotification({
        userId,
        title: "✅ Đã đặt lại mã PIN ký số",
        content: "Mã PIN ký số của đồng chí đã được cập nhật thành công. Vui lòng ghi nhớ và không chia sẻ mã PIN với người khác.",
        refType: "SIGNATURE_PIN_UPDATED",
        refId: saved.id,
      });
    } catch (notifyError) {
      this.logger.warn(`Không gửi được thông báo xác nhận đổi PIN: ${notifyError.message}`);
    }

    return saved;
  }

  async resetPin(userId: number) {
    const signature = await this.signatureRepo.findOne({
      where: {
        userId,
      },
    });

    if (!signature) {
      throw new NotFoundException("Không tìm thấy chữ ký số.");
    }

    const defaultPin = "575575";
    signature.pinHash = await bcrypt.hash(defaultPin, 10);
    signature.mustChangePin = true;

    const saved = await this.signatureRepo.save(signature);

    try {
      await this.notificationsService.createNotification({
        userId,
        title: "Mã PIN đã được đặt lại",
        content: "Quản trị viên đã đặt lại mã PIN của chữ ký số về mặc định 575757. Vui lòng đổi mã PIN khi sử dụng.",
        refType: "RESET_PIN_REQUIRED",
        refId: saved.id,
      });
    } catch (e) {
      this.logger.warn("Không thể tạo thông báo reset PIN.");
    }

    return {
      success: true,
      message: "Đã reset mã PIN thành công.",
    };
  }

  async changePin(userId: number, currentPin: string, confirmPin: string, newPin: string) {
    const pinRegex = /^\d{6}$/;

    if (!pinRegex.test(currentPin)) {
      throw new BadRequestException("PIN hiện tại không hợp lệ.");
    }

    if (!pinRegex.test(newPin)) {
      throw new BadRequestException("PIN mới phải gồm đúng 6 chữ số.");
    }

    if (!pinRegex.test(confirmPin)) {
      throw new BadRequestException("PIN xác nhận không hợp lệ.");
    }

    if (newPin !== confirmPin) {
      throw new BadRequestException("PIN xác nhận không khớp.");
    }

    const signature = await this.signatureRepo.findOne({
      where: { userId },
      select: {
        id: true,
        userId: true,
        imagePath: true,
        pinHash: true,
        mustChangePin: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    // console.log('DEBUG signature:', signature); // xem toàn bộ object trả về
    // console.log('DEBUG pinHash value:', signature?.pinHash, typeof signature?.pinHash);
    if (!signature) {
      throw new NotFoundException("Chưa thiết lập chữ ký số.");
    }

    const matched = await bcrypt.compare(currentPin, signature.pinHash);

    if (!matched) {
      throw new ForbiddenException("Mã PIN hiện tại không đúng.");
    }

    const samePin = await bcrypt.compare(newPin, signature.pinHash);

    if (samePin) {
      throw new BadRequestException("PIN mới phải khác PIN hiện tại.");
    }

    signature.pinHash = await bcrypt.hash(newPin, 10);
    signature.mustChangePin = false;

    const saved = await this.signatureRepo.save(signature);

    await this.notificationsService.createNotification({
      userId,
      title: "Đổi mã PIN",
      content: "Mã PIN chữ ký số đã được thay đổi.",
      refType: "CHANGED_PIN_SUCCESS",
      refId: saved.id,
    });

    //this.logger.log(`User ${userId} đã đổi mã PIN.`);

    return {
      saved,
      success: true,
      message: "Đổi mã PIN thành công.",
    };
  }

  async deleteSignature(userId: number) {
    const signature = await this.signatureRepo.findOne({
      where: { userId },
    });

    if (!signature) {
      throw new NotFoundException("Không tìm thấy chữ ký.");
    }

    // Xóa file nếu tồn tại
    if (signature.imagePath) {
      const filePath = path.join(process.cwd(), signature.imagePath);

      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    // Xóa bản ghi trong DB
    const saved = await this.signatureRepo.remove(signature);
    await this.notificationsService.createNotification({
      userId,
      title: "Xóa chữ kí",
      content: "Chữ kí đã bị xóa",
      refType: "DELETED_SIGNATURE_SUCCESS",
      refId: saved.id,
    });
    return {
      saved,
      message: "Xóa chữ ký thành công.",
    };
  }
}
