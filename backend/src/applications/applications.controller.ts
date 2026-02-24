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
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApplicationsService } from './applications.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { PaginationDto } from 'src/pagination/dto/pagination.dto/pagination.dto';
import {
  ApplicationWithCompanyStats,
  PaginatedResponse,
} from '@trackmyjob/common/server';

@Controller('applications')
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Post()
  async create(
    @Body() createApplicationDto: CreateApplicationDto,
  ): Promise<ApplicationWithCompanyStats> {
    return this.applicationsService.create(createApplicationDto);
  }

  @Get('/stats/companies')
  async getCompaniesStats(): Promise<any> {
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
  async findAll(
    @Query(ValidationPipe) pagination: PaginationDto,
  ): Promise<PaginatedResponse<ApplicationWithCompanyStats>> {
    const skip = (pagination.page - 1) * pagination.limit;
    const params = {
      skip,
      take: pagination.limit,
      orderBy: pagination.order,
      search: pagination.search,
      status: pagination.status,
      subStatus: pagination.subStatus,
    };

    return this.applicationsService.findAll(params);
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ApplicationWithCompanyStats> {
    return this.applicationsService.findOne(id);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateApplicationDto: UpdateApplicationDto,
  ): Promise<ApplicationWithCompanyStats> {
    return this.applicationsService.update(id, updateApplicationDto);
  }

  @Delete(':id')
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ApplicationWithCompanyStats> {
    return this.applicationsService.remove(id);
  }
}
