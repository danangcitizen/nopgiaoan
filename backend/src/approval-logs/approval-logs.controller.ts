import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApprovalLogsService } from './approval-logs.service';
import { CreateApprovalLogDto } from './dto/create-approval-log.dto';
import { QueryApprovalLogDto } from 'src/approval-logs/dto/query-approval-log';

@Controller('approval-logs')
export class ApprovalLogsController {
  constructor(private readonly approvalLogsService: ApprovalLogsService) {}

  // GET /approval-logs?lessonPlanId=&action=&page=&limit=
  @Get()
  findAll(@Query() query: QueryApprovalLogDto) {
    return this.approvalLogsService.findAll(query);
  }

  // GET /approval-logs/lesson-plan/:lessonPlanId
  // Dùng cho modal "Lịch sử phê duyệt" ở FE
  @Get('lesson-plan/:lessonPlanId')
  findByLessonPlan(
    @Param('lessonPlanId', ParseIntPipe) lessonPlanId: number,
  ) {
    return this.approvalLogsService.findByLessonPlan(lessonPlanId);
  }

  // GET /approval-logs/:id
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const log = await this.approvalLogsService.findOne(id);
    if (!log) throw new NotFoundException('Không tìm thấy log');
    return log;
  }

  // POST /approval-logs
  // Thường được gọi từ service khác (approval flow), nhưng vẫn expose cho trường hợp cần ghi log thủ công
  @Post()
  create(@Body() dto: CreateApprovalLogDto) {
    return this.approvalLogsService.create(dto);
  }
}