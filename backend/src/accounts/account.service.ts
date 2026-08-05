import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Like, Repository } from "typeorm";
import { Account } from "./account.entity";
import { CreateAccountDto } from "./dto/create-account.dto";
import { UpdateAccountDto } from "./dto/update-account.dto";
import { QueryAccountDto } from "./dto/query-account.dto";
import * as ExcelJS from "exceljs";
import { CellValue } from "exceljs";
import * as path from "node:path";
import { promises as fs } from "node:fs";
import { VALID_RANKS, VALID_POSITIONS, VALID_UNITS, UNITS_LU_DOAN, UNITS_TIEU_DOAN, UNITS_DAI_DOI, UNITS_TRUNG_DOI } from "./excel.constants";
import { User } from "src/users/user.entity";
import { Unit, UnitType } from '../units/unit.entity'; // chỉnh path cho đúng dự án của bạn
import { Position } from "src/positions/position.entity";

type ImportRow = {
  row: number;

  fullName: string;
  rank: string;
  position: string;
  unit: string;

  startDate: Date | null;
  endDate: Date | null;

  is_active: number;
};
@Injectable()
export class AccountService {
  constructor(
    @InjectRepository(Account)
    private readonly accountRepository: Repository<Account>,

    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,

    @InjectRepository(Position)
    private readonly positionRepository: Repository<Position>,

    @InjectRepository(Unit)
    private readonly unitRepository: Repository<Unit>,

  ) {}

  // ================== CREATE ==================
  async create(createAccountDto: CreateAccountDto): Promise<Account> {
    const { fullName, unit, force } = createAccountDto;

    // 🔍 Kiểm tra trùng: cùng họ tên + cùng đơn vị (không phân biệt hoa/thường, bỏ khoảng trắng thừa)
    const existing = await this.accountRepository
      .createQueryBuilder("acc")
      .where("LOWER(TRIM(acc.fullName)) = LOWER(TRIM(:fullName))", { fullName })
      .andWhere(unit ? "acc.unit = :unit" : "1=1", { unit })
      .getOne();

    if (existing && !force) {
      throw new ConflictException({
        message: `Tài khoản "${existing.fullName}" đã tồn tại tại đơn vị "${existing.unit || "—"}". Bạn có muốn tiếp tục tạo mới không?`,
        code: "ACCOUNT_ALREADY_EXISTS",
        existingAccount: {
          id: existing.id,
          fullName: existing.fullName,
          rank: existing.rank,
          position: existing.position,
          unit: existing.unit,
          is_active: existing.is_active,
        },
        suggestion: "Nếu đây là cùng một người, hãy chọn 'Cập nhật' thay vì tạo mới để tránh trùng lặp dữ liệu.",
      });
    }

    const newAccount = this.accountRepository.create(createAccountDto);
    return await this.accountRepository.save(newAccount);
  }

  // ================== UPDATE ==================
  async update(id: number, updateAccountDto: UpdateAccountDto): Promise<Account> {
    const account = await this.accountRepository.findOne({ where: { id } });

    if (!account) {
      throw new NotFoundException(`Không tìm thấy tài khoản với ID bằng ${id}`);
    }

    const { fullName, unit, force } = updateAccountDto;

    // 🔍 Nếu người dùng đổi fullName/unit, kiểm tra xem có bị trùng với 1 account KHÁC không
    if (fullName || unit) {
      const checkName = fullName ?? account.fullName;
      const checkUnit = unit ?? account.unit;

      const existing = await this.accountRepository
        .createQueryBuilder("acc")
        .where("LOWER(TRIM(acc.fullName)) = LOWER(TRIM(:checkName))", { checkName })
        .andWhere(checkUnit ? "acc.unit = :checkUnit" : "1=1", { checkUnit })
        .andWhere("acc.id != :id", { id }) // loại trừ chính bản ghi đang sửa
        .getOne();

      if (existing && !force) {
        throw new ConflictException({
          message: `Tài khoản "${existing.fullName}" đã tồn tại tại đơn vị "${existing.unit || "—"}". Bạn có chắc muốn đổi thông tin trùng với tài khoản này không?`,
          code: "ACCOUNT_ALREADY_EXISTS",
          existingAccount: {
            id: existing.id,
            fullName: existing.fullName,
            rank: existing.rank,
            position: existing.position,
            unit: existing.unit,
            is_active: existing.is_active,
          },
          suggestion: "Kiểm tra lại họ tên/đơn vị hoặc xác nhận nếu bạn chắc chắn muốn tiếp tục.",
        });
      }
    }

    const updatedAccount = this.accountRepository.merge(account, updateAccountDto);

    try {
      return await this.accountRepository.save(updatedAccount);
    } catch (e) {
      console.log(e);
      throw e;
    }
  }

  async findAll(query: QueryAccountDto) {
    const { search, unit, is_active, page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    const whereCondition: any = {};
    if (is_active !== undefined) whereCondition.is_active = is_active;
    if (unit) whereCondition.unit = unit;
    if (search) whereCondition.fullName = Like(`%${search}%`);

    const [data, total] = await this.accountRepository.findAndCount({
      where: whereCondition,
      skip,
      take: limit,
      order: { created_at: "DESC" },
    });

    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: number): Promise<Account> {
    const account = await this.accountRepository.findOne({
      where: { id },
      relations: ["position"],
    });
    if (!account) {
      throw new NotFoundException(`Không tìm thấy tài khoản với ID ${id}`);
    }
    return account;
  }

  async remove(ids: number | number[]) {
    const idList = Array.isArray(ids) ? ids : [ids];
  
    const accounts = await this.accountRepository.find({
      where: {
        id: In(idList),
      },
    });
  
    if (accounts.length === 0) {
      throw new NotFoundException("Không tìm thấy tài khoản.");
    }
  
    await this.accountRepository.softRemove(accounts);
  
    return {
      message:
        accounts.length === 1
          ? "Xóa tài khoản thành công."
          : `Đã xóa ${accounts.length} tài khoản thành công.`,
      deletedIds: accounts.map((a) => a.id),
    };
  }

  async generateTemplate(): Promise<Buffer> {
    const templatePath = path.join(
      process.cwd(),
      "uploads", // 👈 thêm đúng thư mục
      "templates",
      "importExcel",
      "Mau_Nhap_Nhan_Su.xlsx"
    );

    try {
      return await fs.readFile(templatePath);
    } catch (error) {
      throw new NotFoundException("Không tìm thấy file mẫu Excel");
    }
  }



  async importFromExcel(buffer: Buffer, force = false) {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer as any);
  
    const sheet = workbook.getWorksheet("Danh sách nhân sự") || workbook.getWorksheet("Nhân sự");
    if (!sheet) {
      throw new BadRequestException("Không tìm thấy dữ liệu Sheet hợp lệ.");
    }
  
    const results = {
      success: 0,
      skipped: 0,
      failed: [] as { row: number; reason: string }[],
      conflicts: [] as {
        current: { row: number; fullName: string; rank: string; position: string; unit: string; startDate: Date | null };
        db: { row: number | "DB"; rank: string; position: string; unit: string; startDate: Date | null };
      }[],
      userSyncFailed: [] as { row: number; username: string; reason: string }[], // mới: log dòng leader không tìm thấy user tương ứng
    };
  
    const parseExcelDate = (value: any): Date | null => {
      if (!value) return null;
      if (value instanceof Date) return value;
      if (typeof value === "number") return new Date(Math.round((value - 25569) * 86400 * 1000));
      if (typeof value === "string") {
        const d = new Date(value);
        if (!isNaN(d.getTime())) return d;
      }
      return null;
    };
  
    const formatDate = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : "—");
  
    const MAX_FULLNAME_LEN = 100;
    const MAX_RANK_LEN = 50;
    const MAX_POSITION_LEN = 100;
  
    // ---- Cấp trưởng / cấp phó theo code của bảng positions ----
    const LEADER_CODES = ['bt', 'ct', 'dt', 'ctv/c', 'ctv/d'];
    const CTV_PREFIX_CODES = ['ctv/c', 'ctv/d']; // các code này thêm tiền tố "ctv" vào username
  
    // Slug loại đơn vị dùng để build username, map theo Unit.type (không phụ thuộc cách viết tên đơn vị)
    const UNIT_TYPE_SLUG: Record<string, string> = {
      [UnitType.TRUNG_DOI]: 'trungdoi',
      [UnitType.DAI_DOI]: 'daidoi',
      [UnitType.TIEU_DOAN]: 'tieudoan',
      [UnitType.LU_DOAN]: 'ludoan', // hiện chưa có position "trưởng" cấp lữ đoàn trong bảng positions, giữ để dự phòng
    };
  
    // ---- Load bảng positions 1 lần, map code -> {id, name} ----
    const allPositions = await this.positionRepository.find();
    const positionByCode = new Map(allPositions.map((p) => [p.code, p]));
  
    type ValidRow = {
      row: number;
      fullName: string;
      rank: string;
      positionCode: string;
      positionName: string; // positions.name, dùng để lưu vào accounts.position & users.position
      unit: string;
      unitId: number;
      unitType: string;
      startDate: Date;
      endDate: Date | null;
      is_active: number;
      username: string | null; // chỉ có giá trị nếu thuộc nhóm cấp trưởng
    };
    const validRows: ValidRow[] = [];
  
    const seenByName = new Map<string, { row: number | "DB"; rank: string; position: string; unit: string; startDate: Date | null }[]>();
  
    const checkNameConflict = (row: number, fullName: string, rank: string, position: string, unit: string, startDate: Date | null) => {
      const prevList = seenByName.get(fullName) || [];
      const conflictsFound: typeof results.conflicts = [];
  
      for (const prev of prevList) {
        const diffs: string[] = [];
        if (prev.rank !== rank) diffs.push(`quân hàm (${prev.rank} ↔ ${rank})`);
        if (prev.position !== position) diffs.push(`chức vụ (${prev.position} ↔ ${position})`);
        if (prev.unit !== unit) diffs.push(`đơn vị (${prev.unit} ↔ ${unit})`);
        if (formatDate(prev.startDate) !== formatDate(startDate)) {
          diffs.push(`ngày bổ nhiệm (${formatDate(prev.startDate)} ↔ ${formatDate(startDate)})`);
        }
        if (diffs.length > 0) {
          conflictsFound.push({
            current: { row, fullName, rank, position, unit, startDate },
            db: { row: prev.row, rank: prev.rank, position: prev.position, unit: prev.unit, startDate: prev.startDate },
          });
        }
      }
  
      prevList.push({ row, rank, position, unit, startDate });
      seenByName.set(fullName, prevList);
      return conflictsFound;
    };
  
    // ================== VÒNG 1: ĐỌC + VALIDATE + PHÁT HIỆN XUNG ĐỘT ==================
    for (let i = 2; i <= sheet.rowCount; i++) {
      const row = sheet.getRow(i);
  
      const values: CellValue[] = [];
      for (let c = 1; c <= 7; c++) values.push(row.getCell(c).value);
      const isEmpty = values.every((v) => v === null || v === undefined || String(v).trim() === "");
      if (isEmpty) {
        results.skipped++;
        continue;
      }
  
      const fullName = String(row.getCell(1).text).trim();
      const rank = String(row.getCell(2).text).trim();
      const positionCode = String(row.getCell(3).text).trim(); // Excel lưu CODE (vd: "ctv/d")
      const unitName = String(row.getCell(4).text).trim();
  
      const startDate = parseExcelDate(row.getCell(5).value);
      const endDate = parseExcelDate(row.getCell(6).value);
  
      const activeValue = row.getCell(7).value;
      let is_active = activeValue === null || activeValue === "" ? 1 : Number(activeValue);
  
      if (!fullName) {
        results.skipped++;
        continue;
      }
  
      if (fullName.length > MAX_FULLNAME_LEN) {
        results.failed.push({ row: i, reason: `Họ tên vượt quá ${MAX_FULLNAME_LEN} ký tự` });
        continue;
      }
  
      if (!rank) {
        results.failed.push({ row: i, reason: "Thiếu quân hàm" });
        continue;
      }
      if (!VALID_RANKS.includes(rank)) {
        results.failed.push({ row: i, reason: `Quân hàm "${rank}" không hợp lệ` });
        continue;
      }
      if (rank.length > MAX_RANK_LEN) {
        results.failed.push({ row: i, reason: `Quân hàm vượt quá ${MAX_RANK_LEN} ký tự` });
        continue;
      }
  
      // ---- Validate chức vụ theo bảng positions (thay cho VALID_POSITIONS cứng) ----
      if (!positionCode) {
        results.failed.push({ row: i, reason: "Thiếu chức vụ" });
        continue;
      }
      const positionEntity = positionByCode.get(positionCode);
      if (!positionEntity) {
        results.failed.push({ row: i, reason: `Chức vụ "${positionCode}" không hợp lệ (không có trong danh mục)` });
        continue;
      }
      const positionName = positionEntity.name;
      if (positionName.length > MAX_POSITION_LEN) {
        results.failed.push({ row: i, reason: `Chức vụ vượt quá ${MAX_POSITION_LEN} ký tự` });
        continue;
      }
  
      if (!unitName) {
        results.failed.push({ row: i, reason: "Thiếu đơn vị" });
        continue;
      }
      if (!VALID_UNITS.includes(unitName)) {
        results.failed.push({ row: i, reason: `Đơn vị "${unitName}" không hợp lệ` });
        continue;
      }
  
      // Tìm Unit entity theo tên để lấy id + type (đồng thời check trùng tên giữa các nhánh)
      const matchedUnits = await this.unitRepository.find({ where: { name: unitName } });
      if (matchedUnits.length === 0) {
        results.failed.push({ row: i, reason: `Không tìm thấy đơn vị "${unitName}" trong hệ thống` });
        continue;
      }
      if (matchedUnits.length > 1) {
        results.failed.push({ row: i, reason: `Tên đơn vị "${unitName}" bị trùng ở nhiều nhánh, không thể xác định duy nhất` });
        continue;
      }
      const unitEntity = matchedUnits[0];
  
      if (!startDate) {
        results.failed.push({ row: i, reason: "Ngày bổ nhiệm không hợp lệ" });
        continue;
      }
     
      if (is_active !== 0 && is_active !== 1) {
        results.failed.push({ row: i, reason: "Trạng thái chỉ được nhập 0 hoặc 1" });
        continue;
      }
  
      const dbDup = await this.accountRepository.findOne({
        where: {
          fullName,
          unit: unitName,
          start_date: startDate,
        },
      });
      
      if (dbDup) {
        results.conflicts.push({
          current: {
            row: i,
            fullName,
            rank,
            position: positionName,
            unit: unitName,
            startDate,
          },
          db: {
            row: "DB",
            rank: dbDup.rank,
            position: dbDup.position,
            unit: dbDup.unit,
            startDate: dbDup.start_date,
          },
        });
      
        // Không continue.
        // Vẫn cho phép đưa bản ghi vào validRows.
      }
  
      if (!seenByName.has(fullName)) {
        const dbRecords = await this.accountRepository.find({ where: { fullName } });
        seenByName.set(
          fullName,
          dbRecords.map((r) => ({ row: "DB" as const, rank: r.rank, position: r.position, unit: r.unit, startDate: r.start_date ?? null }))
        );
      }
      const conflictsFound = checkNameConflict(i, fullName, rank, positionName, unitName, startDate);
      if (conflictsFound.length > 0) results.conflicts.push(...conflictsFound);
  
      // ---- Tính username nếu là chức vụ cấp TRƯỞNG ----
      let username: string | null = null;
      if (LEADER_CODES.includes(positionCode)) {
        const numMatch = unitName.match(/(\d+)\s*$/);
        if (!numMatch) {
          results.failed.push({ row: i, reason: `Không xác định được số hiệu đơn vị từ "${unitName}"` });
          continue;
        }
        const unitNumber = numMatch[1];
        const slug = UNIT_TYPE_SLUG[unitEntity.type];
        if (!slug) {
          results.failed.push({ row: i, reason: `Không xác định được loại đơn vị cho "${unitName}"` });
          continue;
        }
        const prefix = CTV_PREFIX_CODES.includes(positionCode) ? 'ctv' : '';
        username = `${prefix}${slug}${unitNumber}`;
      }
      // Cấp phó (pct, pdt, ctvp/c, ctvp/d) và admin: username = null -> không sync sang users
  
      validRows.push({
        row: i,
        fullName,
        rank,
        positionCode,
        positionName,
        unit: unitName,
        unitId: unitEntity.id,
        unitType: unitEntity.type,
        startDate,
        endDate,
        is_active,
        username,
      });
    }
  
    if (!force && results.conflicts.length > 0) {
      return { needConfirm: true, conflicts: results.conflicts };
    }
  
    // ================== VÒNG 2: GHI DỮ LIỆU (transaction) ==================
    const queryRunner = this.accountRepository.manager.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
  
    try {
      for (const v of validRows) {
        try {
          const account = queryRunner.manager.create(Account, {
            fullName: v.fullName,
            rank: v.rank,
            position: v.positionName,
            unit: v.unit,
            start_date: v.startDate,
            end_date: v.endDate,
            is_active: Boolean(v.is_active),   // ép kiểu number -> boolean
          });
          await queryRunner.manager.save(account);
          results.success++;
  
          // ---- Chỉ sync sang users nếu là cấp trưởng (đã có username) ----
          if (v.username) {
            const updateResult = await queryRunner.manager
              .createQueryBuilder()
              .update(User)
              .set({ fullName: v.fullName, rank: v.rank, position: v.positionName, unitId: v.unitId })
              .where("username = :username", { username: v.username })
              .execute();
  
            if (!updateResult.affected) {
              results.userSyncFailed.push({
                row: v.row,
                username: v.username,
                reason: "Không tìm thấy tài khoản (users.username) tương ứng để đồng bộ",
              });
            }
          }
        } catch (err: any) {
          results.failed.push({ row: v.row, reason: err.message });
        }
      }
  
      await queryRunner.commitTransaction();
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  
    return results;
  }

  private applyDataValidation(
    workbook: ExcelJS.Workbook, // Cần truyền workbook vào để quản lý Named Ranges
    sheet: ExcelJS.Worksheet,
    rowCount = 1000
  ) {
    // 1. Lấy hoặc tạo sheet ẩn _Lookup
    let lookupSheet = workbook.getWorksheet("_Lookup");
    if (!lookupSheet) {
      lookupSheet = workbook.addWorksheet("_Lookup");
      // (Nếu bạn đã ghi dữ liệu Quân hàm ở cột A, Chức vụ ở cột B rồi thì giữ nguyên, dưới đây ta ghi tiếp các danh sách đơn vị)
    }

    // --- BƯỚC KHỞI TẠO DỮ LIỆU ĐƠN VỊ VÀ ĐẶT NAMED RANGE TRÊN SHEET _LOOKUP ---
    // Ghi danh sách đơn vị vào các cột riêng biệt trên sheet _Lookup (Ví dụ bắt đầu từ cột E, F, G, H)
    const columnsData = [
      { col: "E", name: "TrungDoi", data: UNITS_TRUNG_DOI },
      { col: "F", name: "DaiDoi", data: UNITS_DAI_DOI },
      { col: "G", name: "TieuDoan", data: UNITS_TIEU_DOAN },
      { col: "H", name: "LuDoan", data: UNITS_LU_DOAN },
    ];

    columnsData.forEach(({ col, name, data }) => {
      data.forEach((val, index) => {
        lookupSheet.getCell(`${col}${index + 1}`).value = val;
      });
      // Định nghĩa Named Range cho Excel nhận diện
      workbook.definedNames.add(`'_Lookup'!$${col}$1:$${col}$${data.length}`, name);
    });

    // Tạo bảng Mapping giữa "Chức vụ" -> "Tên Named Range" ở cột M và N trên sheet _Lookup
    const positionMapping = [
      { pos: "bt", range: "TrungDoi" },
      { pos: "ct", range: "DaiDoi" },
      { pos: "pct", range: "DaiDoi" },
      { pos: "ctv/c", range: "DaiDoi" },
      { pos: "ctvp/c", range: "DaiDoi" },
      { pos: "dt", range: "TieuDoan" },
      { pos: "pdt", range: "TieuDoan" },
      { pos: "ctv/d", range: "TieuDoan" },
      { pos: "ctvp/d", range: "TieuDoan" },
      { pos: "Admin", range: "LuDoan" }, // Giả định Admin được chọn tất cả hoặc Lữ đoàn
    ];

    positionMapping.forEach((item, index) => {
      lookupSheet.getCell(`M${index + 1}`).value = item.pos;
      lookupSheet.getCell(`N${index + 1}`).value = item.range;
    });

    // --- BƯỚC ÁP DỤNG DATA VALIDATION CHO TỪNG DÒNG ---
    for (let row = 2; row <= rowCount; row++) {
      // Cột B: Quân hàm (Giữ nguyên logic của bạn)
      sheet.getCell(`B${row}`).dataValidation = {
        type: "list",
        allowBlank: false,
        showErrorMessage: true,
        formulae: [`'_Lookup'!$A$1:$A$${VALID_RANKS.length}`],
      };

      // Cột C: Chức vụ (Giữ nguyên logic của bạn)
      sheet.getCell(`C${row}`).dataValidation = {
        type: "list",
        allowBlank: false,
        showErrorMessage: true,
        formulae: [`'_Lookup'!$B$1:$B$${VALID_POSITIONS.length}`],
      };

      // Cột D: Đơn vị (Dùng công thức INDIRECT kết hợp VLOOKUP động theo ô C tương ứng)
      // SỬA LẠI CHO ĐÚNG
      sheet.getCell(`D${row}`).dataValidation = {
        type: "list",
        allowBlank: true,
        showErrorMessage: true,
        errorTitle: "Lỗi chọn đơn vị", // Thử đặt ở cấp ngoài cùng
        error: "Vui lòng chọn đơn vị đúng với phân cấp của Chức vụ!", // Định dạng chuỗi trực tiếp theo yêu cầu của TS
        formulae: [`=INDIRECT(VLOOKUP(C${row}, '_Lookup'!$M$1:$N$${positionMapping.length}, 2, FALSE))`],
      };

      // Cột G: Trạng thái (Giữ nguyên)
      sheet.getCell(`G${row}`).dataValidation = {
        type: "list",
        allowBlank: false,
        showErrorMessage: true,
        formulae: ["'_Lookup'!$D$1:$D$2"],
      };
    }
  }

  private formatSheet(sheet: ExcelJS.Worksheet) {
    sheet.views = [
      {
        state: "frozen",
        ySplit: 1,
      },
    ];

    sheet.autoFilter = "A1:G1";

    const header = sheet.getRow(1);

    header.height = 24;

    header.font = {
      bold: true,
      color: { argb: "FFFFFFFF" },
    };

    header.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: {
        argb: "1F4E78",
      },
    };

    header.alignment = {
      horizontal: "center",
      vertical: "middle",
    };

    sheet.getColumn(5).numFmt = "dd/mm/yyyy";
    sheet.getColumn(6).numFmt = "dd/mm/yyyy";

    sheet.eachRow((row) => {
      row.eachCell((cell) => {
        cell.border = {
          top: { style: "thin" },
          left: { style: "thin" },
          bottom: { style: "thin" },
          right: { style: "thin" },
        };
      });
    });
  }
  async exportToExcel() {
    const workbook = new ExcelJS.Workbook();

    // Sheet dữ liệu
    const sheet = workbook.addWorksheet("Danh sách nhân sự");

    // Sheet chứa danh sách dropdown
    const lookupSheet = workbook.addWorksheet("_Lookup");

    // ====== Dữ liệu dropdown ======
    VALID_RANKS.forEach((value, index) => {
      lookupSheet.getCell(`A${index + 1}`).value = value;
    });

    VALID_POSITIONS.forEach((value, index) => {
      lookupSheet.getCell(`B${index + 1}`).value = value;
    });

    VALID_UNITS.forEach((value, index) => {
      lookupSheet.getCell(`C${index + 1}`).value = value;
    });

    lookupSheet.getCell("D1").value = 0;
    lookupSheet.getCell("D2").value = 1;

    // Ẩn sheet
    lookupSheet.state = "veryHidden";

    // ====== Header ======
    sheet.columns = [
      { header: "Họ tên quân nhân", key: "fullName", width: 35 },
      { header: "Quân hàm", key: "rank", width: 18 },
      { header: "Chức vụ", key: "position", width: 18 },
      { header: "Đơn vị", key: "unit", width: 22 },
      { header: "Ngày bổ nhiệm", key: "start_date", width: 18 },
      { header: "Ngày kết thúc", key: "end_date", width: 18 },
      { header: "Trạng thái", key: "is_active", width: 16 },
    ];

    // ====== Dữ liệu ======
    const accounts = await this.accountRepository.find({
      order: {
        unit: "ASC",
        fullName: "ASC",
      },
    });

    accounts.forEach((item) => {
      sheet.addRow({
        fullName: item.fullName,
        rank: item.rank,
        position: item.position,
        unit: item.unit,
        start_date: item.start_date,
        end_date: item.end_date,
        is_active: item.is_active,
      });
    });

    // Format
    this.formatSheet(sheet);

    // Dropdown
    this.applyDataValidation(workbook, sheet, Math.max(accounts.length + 100, 1000));

    return workbook.xlsx.writeBuffer();
  }
}
