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
  constructor(private prisma: PrismaService) {}

  create(createApplicationDto: CreateApplicationDto) {
    return 'This action adds a new application';
  }

  async findAll(params: PaginationParams) {
    // 1. Ejecutamos el conteo total, la data paginada Y el conteo por empresa
    const [total, applications, companyCounts] = await Promise.all([
      this.prisma.application.count(),
      this.prisma.application.findMany({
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
      }),
      this.prisma.application.groupBy({
        by: ['companyName'],
        _count: { id: true },
      }),
    ]);

    // 2. Transformamos la data para incluir el "interés previo"
    const dataWithStats = applications.map((app) => {
      const stats = companyCounts.find(
        (c) => c.companyName === app.companyName,
      );
      const totalPostulationsInThisCompany = stats?._count?.id || 0;
      return {
        ...app,
        totalPostulationsInThisCompany: totalPostulationsInThisCompany,
        isRepeated: totalPostulationsInThisCompany > 1,
      };
    });

    // Calcular metadatos de paginación
    const page = Math.floor(params.skip / params.take) + 1;
    const limit = params.take;
    const lastPage = Math.ceil(total / limit);

    return {
      data: dataWithStats,
      meta: {
        page: page,
        limit: limit,
        total: total,
        pages: lastPage,
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    };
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
