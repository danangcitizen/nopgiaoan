import { Controller, Get, Post, Body, Patch, Param, Delete, Query, ParseIntPipe, Res, UseInterceptors, UploadedFile, Header, StreamableFile, NotFoundException } from "@nestjs/common";
import { AccountService } from "./account.service";
import { CreateAccountDto } from "./dto/create-account.dto";
import { UpdateAccountDto } from "./dto/update-account.dto";
import { QueryAccountDto } from "./dto/query-account.dto";
import { FileInterceptor } from "@nestjs/platform-express";
import type { Response } from "express";

@Controller("accounts")
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  @Get()
  findAll(@Query() queryAccountDto: QueryAccountDto) {
    return this.accountService.findAll(queryAccountDto);
  }

  @Get("template")
  @Header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
  @Header("Content-Disposition", 'attachment; filename="mau_nhap_nhan_su_ERP.xlsx"')
  async downloadTemplate() {
    const buffer = await this.accountService.generateTemplate();
    return new StreamableFile(buffer);
  }

  @Post("import")
  @UseInterceptors(FileInterceptor("file"))
  importExcel(@UploadedFile() file: Express.Multer.File, @Query("force") force?: string) {
    return this.accountService.importFromExcel(file.buffer, force === "true");
  }

  @Get("export")
  async exportExcel(@Res() res: Response) {
    const buffer = await this.accountService.exportToExcel();

    const now = new Date();
    const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;

    res.set({
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="Danh_sach_nhan_su_${date}.xlsx"`,
    });

    res.send(buffer);
  }

  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.accountService.findOne(id);
  }

  @Patch(":id")
  update(@Param("id", ParseIntPipe) id: number, @Body() updateAccountDto: UpdateAccountDto) {
    // console.log(id);
    // console.log(updateAccountDto);
    return this.accountService.update(id, updateAccountDto);
  }

  @Delete(":id")
  remove(@Param("id", ParseIntPipe) id: number) {
    return this.accountService.remove(id);
  }

  // Xóa nhiều
  @Delete()
  removeMany(@Body() body: { ids: number[] }) {
    return this.accountService.remove(body.ids);
  }
}
