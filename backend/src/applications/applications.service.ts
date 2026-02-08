import { Injectable } from '@nestjs/common';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { PrismaService } from 'src/prisma/prisma.service';

export interface PaginationParams {
  skip: number;
  take: number;
  orderBy: 'asc' | 'desc';
}

@Injectable()
export class ApplicationsService {
  constructor(private prisma: PrismaService) { }

  create(createApplicationDto: CreateApplicationDto) {
    return 'This action adds a new application';
  }

  async findAll(params: PaginationParams) {
    return await this.prisma.application.findMany({
      skip: params.skip,
      take: params.take,
      orderBy: { createdAt: params.orderBy },
      select: {
        id: true,
        companyName: true,
        positionName: true,
        status: true,
        subStatus: true,
        offerDate: true,
        createdAt: true,
      },
    });
  }

  async count() {
    return this.prisma.application.count();
  }

  async getCompaniesStats() {
    return await this.prisma.application.groupBy({
      by: ['companyName'],
      _count: { id: true },
      orderBy: {
        _count: { id: 'desc' },
      },
    });
  }

  findOne(id: number) {
    return `This action returns a #${id} application`;
  }

  update(id: number, updateApplicationDto: UpdateApplicationDto) {
    return `This action updates a #${id} application`;
  }

  remove(id: number) {
    return `This action removes a #${id} application`;
  }
}
