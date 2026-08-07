import {
    Controller,
    Get,
    Post,
  } from '@nestjs/common';
  
  import { TrainingService } from './training.service';
  
  @Controller('training')
  export class TrainingController {
    constructor(
      private readonly trainingService: TrainingService,
    ) {}
  
    /**
     * Dashboard
     */
    @Get()
    async dashboard() {
      return this.trainingService.getDashboard();
    }
  
    /**
     * Đồng bộ dữ liệu
     */
    @Post('sync')
    async sync() {
      return this.trainingService.sync();
    }
  
    /**
     * Import kế hoạch
     */
    @Post('import')
    async importTrainingPlan() {
      return this.trainingService.importTrainingPlan();
    }
  
    /**
     * Parse DOCX
     */
    @Post('parse-docx')
    async parseDocx() {
      return this.trainingService.parseDocx();
    }
  
    /**
     * Parse XLSX
     */
    @Post('parse-xlsx')
    async parseExcel() {
      return this.trainingService.parseExcel();
    }
  
    /**
     * Sinh lịch huấn luyện
     */
    @Post('generate-schedules')
    async generateSchedules() {
      return this.trainingService.generateSchedules();
    }
  
    /**
     * Thống kê
     */
    @Get('statistics')
    async statistics() {
      return this.trainingService.statistics();
    }
  }