import { Controller, Post, UseInterceptors, UploadedFile, Body, BadRequestException, Patch, Param, ParseIntPipe, Logger, Get, UseGuards, Delete, Request } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { DigitalSignaturesService } from "./digital-signature.service";
import { CreateDigitalSignatureDto } from "./dto/create-digital-signature.dto";
import { SetPinDto } from "./dto/set-pin.dto";
import { JwtAuthGuard } from "src/auth/Guard/jwt-auth.guard";
import { ChangePinDto } from "src/digital-signatures/dto/change-pin.dto";

@Controller("digital-signatures")
export class DigitalSignaturesController {
  constructor(private readonly signatureService: DigitalSignaturesService) {}
  private readonly logger = new Logger(DigitalSignaturesController.name);

  @UseGuards(JwtAuthGuard)
  @Get("user/my-pin-info/:userId") // Thay đổi cấu trúc route, không truyền ID lên URL nữa
  async findMyPinInfo(@Param("userId") userId: number) {
    return this.signatureService.getMySigInfo(userId);
  }

  @Post("upload")
  @UseInterceptors(FileInterceptor("file"))
  async assignSignature(@UploadedFile() file: Express.Multer.File, @Body() dto: CreateDigitalSignatureDto) {
    if (!file) throw new BadRequestException("Vui lòng cung cấp file ảnh chữ ký (PNG/JPG).");

    const allowedMimeTypes = ["image/png", "image/jpeg", "image/jpg"];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException("Định dạng file không hợp lệ. Chỉ chấp nhận PNG hoặc JPG.");
    }

    const maxSize = 2 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new BadRequestException("Dung lượng file quá lớn. Vui lòng chọn file dưới 2MB.");
    }

    try {
      return await this.signatureService.createOrUpdateSignature(String(dto.userId), file);
    } catch (err) {
      this.logger.error(err.stack);
    
      throw new BadRequestException({
        message: "Lỗi xử lý chữ ký",
        detail: err.message,
      });
    }
  }

  @Patch("user/:userId/set-first-pin")
  async setFirstPin(@Param("userId") userId: number) {
    return this.signatureService.setFirstPin(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch("user/:userId/set-pin")
  async setPin(@Param("userId", ParseIntPipe) userId: number, @Body() dto: SetPinDto) {
    return await this.signatureService.setPin(userId, dto.pin);
  }

  @UseGuards(JwtAuthGuard)
  @Patch("user/:userId/reset-pin")
  async resetPin(@Param("userId", ParseIntPipe) userId: number) {
    return this.signatureService.resetPin(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get(":userId/pin-info")
  getPinInfo(@Param("userId") userId: number) {
    return this.signatureService.getPinInfo(userId);
  }

  @Patch("user/:userId/change-pin")
  @UseGuards(JwtAuthGuard)
  async changePin(@Param("userId", ParseIntPipe) userId: number, @Body() dto: ChangePinDto) {
    return this.signatureService.changePin(userId, dto.currentPin, dto.confirmPin, dto.newPin);
  }

  @Delete("user/:userId/delete")
  @UseGuards(JwtAuthGuard)
  async deleteSignature(@Param("userId", ParseIntPipe) userId: number) {
    return this.signatureService.deleteSignature(userId);
  }
}
