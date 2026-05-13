import { 
  Controller,Post, UseInterceptors,UploadedFile, Body, BadRequestException,Patch,Param,ParseIntPipe, Logger
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DigitalSignaturesService } from './digital-signature.service';
import { CreateDigitalSignatureDto } from './dto/create-digital-signature.dto';
import { UpdateSignatureStatusDto } from './dto/update-status.dto';

@Controller('users/digital-signatures')
export class DigitalSignaturesController {
  constructor(private readonly signatureService: DigitalSignaturesService) {}
  private readonly logger = new Logger(DigitalSignaturesController.name);
  @Post('assign')
  @UseInterceptors(FileInterceptor('file')) 
  async assignSignature(
    @UploadedFile() file: Express.Multer.File,
    // ✅ Sửa lại dto: any để tránh class-validator chặn 400 trước khi log
    // @Body() dto: any, 
    @Body() dto: CreateDigitalSignatureDto, // ✅ Dùng lại DTO thay vì any
  ) {
   // 1. Log dữ liệu để giám sát (Optional)
   this.logger.log(`Yêu cầu cấp phát chữ ký cho UserId: ${dto.userId}`);

   // 2. Kiểm tra sự tồn tại của file
   if (!file) { 
     throw new BadRequestException('Vui lòng cung cấp file ảnh chữ ký (PNG/JPG).');
   }

   // 3. Kiểm tra định dạng file (Security check)
   const allowedMimeTypes = ['image/png', 'image/jpeg', 'image/jpg'];
   if (!allowedMimeTypes.includes(file.mimetype)) {
     throw new BadRequestException('Định dạng file không hợp lệ. Chỉ chấp nhận PNG hoặc JPG.');
   }

   // 4. Giới hạn dung lượng file (ví dụ: 2MB)
   const maxSize = 2 * 1024 * 1024;
   if (file.size > maxSize) {
     throw new BadRequestException('Dung lượng file quá lớn. Vui lòng chọn file dưới 2MB.');
   }

   try {
     // Gọi service xử lý logic nghiệp vụ và lưu Database
     return await this.signatureService.createOrUpdateSignature(dto.userId, file);
   } catch (error) {
     this.logger.error(`Lỗi khi xử lý chữ ký: ${error.message}`);
     throw error;
   }
  }

 /**
  * Cập nhật trạng thái hoạt động (Bật/Tắt) của chữ ký số
  */
 @Patch(':id/status')
 async updateStatus(
   @Param('id', ParseIntPipe) id: number,
   @Body() updateDto: UpdateSignatureStatusDto,
 ) {
   return await this.signatureService.updateStatus(id, updateDto.isActive);
 }
}