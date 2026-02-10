import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { StatusType, SubStatusType } from 'src/generated/prisma/enums'; // Added import for enums
import { AuditLogModel } from 'src/generated/prisma/models';

// Define an interface for the return type of findOne
export interface ApplicationWithCompanyStats {
  id: string;
  companyName: string;
  positionName: string;
  status: StatusType; // Corrected type
  subStatus?: SubStatusType; // Corrected type and made optional
  offerDate?: Date | null; // Made optional
  createdAt: Date;
  auditLogs?: AuditLogModel[]; // Example, replace 'any' with actual AuditLog type if available

  totalCompanyPostulations: number;
  companyIsRepeated: boolean;
}

export interface PaginationParams {
  skip: number;
  take: number;
  orderBy: 'asc' | 'desc';
}

@Injectable()
export class ApplicationsService {
  constructor(private prisma: PrismaService) {}

  async create(
    createApplicationDto: CreateApplicationDto,
  ): Promise<ApplicationWithCompanyStats> {
    const { status, subStatus, ...applicationData } = createApplicationDto;

    const initialStatus = status ?? StatusType.SOLICITADO;
    const initialSubStatus = subStatus ?? SubStatusType.SOLICITADO;

    const newApplication = await this.prisma.application.create({
      data: {
        ...applicationData,
        status: initialStatus,
        subStatus: initialSubStatus,
        auditLogs: {
          create: {
            toStatus: initialStatus,
            fromStatus: undefined,
            toSubStatus: initialSubStatus,
            fromSubStatus: undefined,
            notes: 'Creación de la postulación',
          },
        },
      },
      include: {
        auditLogs: true,
      },
    });

    const totalCompanyPostulations = await this.prisma.application.count({
      where: { companyName: newApplication.companyName },
    });
    const companyIsRepeated = totalCompanyPostulations > 1;

    return {
      ...newApplication,
      totalCompanyPostulations,
      companyIsRepeated,
    };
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

    // Calculate pagination metadata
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

  async findOne(id: string): Promise<ApplicationWithCompanyStats> {
    // id a number y Promise<ApplicationWithCompanyStats>
    const application = await this.prisma.application.findUnique({
      where: { id },
      include: {
        auditLogs: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!application) {
      // Usando NotFoundException para mayor claridad semántica
      throw new NotFoundException(`Application with ID ${id} not found.`);
    }

    const totalCompanyPostulations = await this.prisma.application.count({
      where: { companyName: application.companyName },
    });

    // Añadir el flag isRepeated
    const companyIsRepeated = totalCompanyPostulations > 1;

    // Devolver el objeto de aplicación enriquecido
    return {
      ...application,
      totalCompanyPostulations,
      companyIsRepeated,
    };
  }

  async update(id: string, updateApplicationDto: UpdateApplicationDto) {
    const currentApp = await this.findOne(id);

    return await this.prisma.$transaction(async (tx) => {
      const updatedApp = await tx.application.update({
        where: { id },
        data: {
          ...updateApplicationDto,
        },
      });

      if (updateApplicationDto.status || updateApplicationDto.subStatus) {
        await tx.auditLog.create({
          data: {
            applicationId: id,
            fromStatus: currentApp.status,
            toStatus: updatedApp.status,
            fromSubStatus: currentApp.subStatus,
            toSubStatus: updatedApp.subStatus,
            notes:
              updateApplicationDto.notes || 'Actualización de estado/subestado',
          },
        });
      }

      return updatedApp;
    });
  }

  async remove(id: string): Promise<ApplicationWithCompanyStats> {
    // Reutilizamos `this.findOne(id)` que ya lanza NotFoundException si no existe.
    const applicationToRemove = await this.findOne(id);

    // Paso 2: Si la aplicación fue encontrada (no se lanzó excepción en findOne), procedemos con la eliminación.
    await this.prisma.application.delete({
      where: { id },
    });

    // Paso 3: Devolvemos el objeto de la aplicación que fue eliminada, ya enriquecido.
    return applicationToRemove;
  }
}
