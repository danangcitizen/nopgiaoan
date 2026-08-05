import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { Position } from './position.entity';
import { CreatePositionDto } from './dto/create-position.dto';
import { UpdatePositionDto } from './dto/update-position.dto';
import { QueryPositionDto } from './dto/query-position.dto';
import { Account } from 'src/accounts/account.entity';

@Injectable()
export class PositionService {
  constructor(
    @InjectRepository(Position)
    private readonly positionRepository: Repository<Position>,

    @InjectRepository(Account)
    private readonly accountRepository: Repository<Account>,
  ) {}

  async create(createPositionDto: CreatePositionDto): Promise<Position> {
    const position = this.positionRepository.create(createPositionDto);
    return await this.positionRepository.save(position);
  }

  async findAll(query: QueryPositionDto) {
    const { search, page, limit } = query;
    
    // Sử dụng toán tử ?? để phòng hờ trường hợp undefined
    const skip = ((page ?? 1) - 1) * (limit ?? 10);
    const whereCondition = search
    ? [
        { name: Like(`%${search}%`) },
        { description: Like(`%${search}%`) },
      ]
    : {};
    // Lúc này khi truyền vào 'take' và 'skip', bạn cũng dùng biến đã có fallback:
    const [data, total] = await this.positionRepository.findAndCount({
      where: whereCondition,
      skip,
      take: limit ?? 10,
      order: { created_at: 'DESC' },
    });
  
    return {
      data,
      meta: {
        total,
        page: page ?? 1,
        limit: limit ?? 10,
        totalPages: Math.ceil(total / (limit ?? 10)),
      },
    };
  }
  async findOne(id: number): Promise<Position> {
    const position = await this.positionRepository.findOne({
      where: { id },
      relations: ['accounts'], // Trả về kèm danh sách nhân sự đang giữ chức vụ này
    });
    
    if (!position) {
      throw new NotFoundException(`Không tìm thấy chức vụ với ID ${id}`);
    }
    return position;
  }

  async update(id: number, updatePositionDto: UpdatePositionDto): Promise<Position> {
    const position = await this.findOne(id);
    const updatedPosition = this.positionRepository.merge(position, updatePositionDto);
    return await this.positionRepository.save(updatedPosition);
  }

  async remove(id: number): Promise<{ message: string }> {
    // 1. Tìm chức vụ theo ID
    const position = await this.positionRepository.findOne({ where: { id } });

    // 2. Nếu không tìm thấy chức vụ
    if (!position) {
      throw new NotFoundException(`Không tìm thấy chức vụ với ID ${id}`);
    }

    // 3. Kiểm tra ràng buộc thủ công: Đếm số lượng account đang có trường 'position' trùng với tên của chức vụ này
    const accountCount = await this.accountRepository.count({
      where: { position: position.name }, // So khớp chuỗi (ví dụ: position = "Trưởng phòng")
    });

    // Nếu có nhân sự đang giữ chức vụ này thì chặn không cho xóa
    if (accountCount > 0) {
      throw new ConflictException(
        `Không thể xóa chức vụ này vì đang có ${accountCount} nhân sự đảm nhiệm. Hãy chuyển chức vụ của họ trước!`,
      );
    }

    // 4. Nếu an toàn, tiến hành xóa cứng chức vụ khỏi DB
    await this.positionRepository.remove(position);
    
    return { message: `Xóa thành công chức vụ ID ${id}` };
  }
}