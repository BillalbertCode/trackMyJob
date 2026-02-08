import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ValidationPipe,
} from '@nestjs/common';
import { ApplicationsService } from './applications.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { PaginationDto } from 'src/pagination/dto/pagination.dto/pagination.dto';

@Controller('applications')
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Post()
  create(@Body() createApplicationDto: CreateApplicationDto) {
    return this.applicationsService.create(createApplicationDto);
  }

  @Get('/stats/companies')
  async getCompaniesStats() {
    const stats = await this.applicationsService.getCompaniesStats();
    return {
      data: stats,
      summary: {
        totalCompanies: stats.length,
        totalApplications: stats.reduce((sum, c) => sum + c._count.id, 0),
        topCompany: stats[0] ? stats[0].companyName : 'Ninguna',
      },
    };
  }

  @Get()
  async findAll(@Query(ValidationPipe) pagination: PaginationDto) {
    // convbert page/limit → skip/take
    const skip = (pagination.page - 1) * pagination.limit;
    const params = {
      skip,
      take: pagination.limit,
      orderBy: pagination.order,
    };

    const [data, total] = await Promise.all([
      this.applicationsService.findAll(params),
      this.applicationsService.count(),
    ]);

    return {
      data,
      meta: {
        page: pagination.page,
        limit: pagination.limit,
        total,
        pages: Math.ceil(total / pagination.limit),
        hasNext: pagination.page * pagination.limit < total,
        hasPrev: pagination.page > 1,
      },
    };
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.applicationsService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateApplicationDto: UpdateApplicationDto) {
    return this.applicationsService.update(+id, updateApplicationDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.applicationsService.remove(+id);
  }
}
