import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  PaginatedResponse,
  PaginationParams,
  StatusType,
  SubStatusType,
  ApplicationWithCompanyStats,
  Prisma,
} from '@trackmyjob/common/server';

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

  async findAll(
    params: PaginationParams,
  ): Promise<PaginatedResponse<ApplicationWithCompanyStats>> {
    //Ahi una forma menos compleja de escribir esto? Si, pero me da weba
    /* const whereClausule: Prisma.ApplicationWhereInput = {
      AND: [
        params.search
          ? {
            OR: [
              {
                companyName: { contains: params.search, mode: 'insensitive' },
              },
              {
                positionName: {
                  contains: params.search,
                  mode: 'insensitive',
                },
              },
            ],
          }
          : {},
        params.subStatus ? { subStatus: params.subStatus } : {},
        params.status ? { status: params.status } : {},
      ].filter(Boolean) as Prisma.ApplicationWhereInput['AND'],
    } satisfies Prisma.ApplicationWhereInput; */

    // 1. Ejecutamos el conteo total, la data paginada Y el conteo por empresa
    const whereClause = this.buildWhereClause(params);

    const [total, applications, companyCounts] = await Promise.all([
      this.prisma.application.count({ where: whereClause }),
      this.prisma.application.findMany({
        where: whereClause,
        skip: params.skip,
        take: params.take,
        orderBy: { createdAt: params.orderBy },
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
      const postulationsCount = stats?._count?.id || 0;
      return {
        ...app,
        totalCompanyPostulations: postulationsCount,
        companyIsRepeated: postulationsCount > 1,
      };
    });

    // Calculate pagination metadata
    const page = Math.floor(params.skip / params.take) + 1;
    const limit = params.take;
    const lastPage = Math.ceil(total / limit);

    return {
      data: dataWithStats,
      meta: {
        page,
        limit,
        total,
        pages: lastPage,
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    };
  }

  async count(params: PaginationParams) {
    const whereClausule = this.buildWhereClause(params);

    return this.prisma.application.count({ where: whereClausule });
  }

  private buildWhereClause(
    params: PaginationParams,
  ): Prisma.ApplicationWhereInput {
    const conditions: Prisma.ApplicationWhereInput[] = [];

    if (params.search) {
      conditions.push({
        OR: [
          { companyName: { contains: params.search, mode: 'insensitive' } },
          { positionName: { contains: params.search, mode: 'insensitive' } },
        ],
      });
    }

    if (params.status) {
      conditions.push({
        status: params.status,
      });
    }

    if (params.subStatus) {
      conditions.push({
        subStatus: params.subStatus,
      });
    }

    return conditions.length ? { AND: conditions } : {};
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

  async update(
    id: string,
    updateApplicationDto: UpdateApplicationDto,
  ): Promise<ApplicationWithCompanyStats> {
    const currentApp = await this.findOne(id);

    // Desestructurar status, subStatus y auditLogNotes del DTO
    const {
      status: newStatus,
      subStatus: newSubStatus,
      auditLogNotes, // <--- Extraemos el nuevo campo
      ...updateData // <--- updateData ahora contiene el resto, incluyendo `notes` de la aplicación
    } = updateApplicationDto;

    const statusChanged =
      newStatus !== undefined && newStatus !== currentApp.status;
    const subStatusChanged =
      newSubStatus !== undefined && newSubStatus !== currentApp.subStatus;

    const hasNewAuditNote = !!auditLogNotes && auditLogNotes.trim().length > 0;
    const needsAuditLog = statusChanged || subStatusChanged || hasNewAuditNote;

    await this.prisma.$transaction(async (tx) => {
      await tx.application.update({
        where: { id },
        data: {
          ...updateData, // <--- Aquí se incluye el `notes` general de la aplicación
          ...(newStatus !== undefined && { status: newStatus }),
          ...(newSubStatus !== undefined && { subStatus: newSubStatus }),
        },
      });

      if (needsAuditLog) {
        await tx.auditLog.create({
          data: {
            applicationId: id,
            fromStatus: currentApp.status,
            toStatus: newStatus || currentApp.status,
            fromSubStatus: currentApp.subStatus,
            toSubStatus: newSubStatus || currentApp.subStatus,
            notes: auditLogNotes || 'Actualización de estado/subestado', // <--- Usamos el nuevo campo
          },
        });
      }
    });

    return await this.findOne(id);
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
