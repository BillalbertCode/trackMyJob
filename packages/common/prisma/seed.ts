import {
  StatusType,
  SubStatusType,
  JobType,
} from '../src/generated/prisma/enums';

import { PrismaClient } from '../src/generated/prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Borrar datos existentes para evitar duplicados si lo corres varias veces
  await prisma.auditLog.deleteMany();
  await prisma.application.deleteMany();

  // 1. Una postulación activa en proceso
  await prisma.application.create({
    data: {
      companyName: 'Google',
      positionName: 'Senior Backend Developer',
      postulationPlatform: 'LinkedIn',
      jobUrl: 'https://www.google.com/careers/123',
      status: StatusType.EN_PROCESO,
      subStatus: SubStatusType.ENTREVISTA,
      location: 'Remoto, USA',
      typeJob: JobType.REMOTO,
      userScore: 5,
      notes:
        'Me contactó el recruiter por LinkedIn. La entrevista técnica es el próximo martes.',
      auditLogs: {
        create: [
          {
            fromStatus: StatusType.SOLICITADO,
            toStatus: StatusType.SOLICITADO,
            notes: 'Solicitud enviada',
          },
          {
            fromStatus: StatusType.SOLICITADO,
            toStatus: StatusType.EN_PROCESO,
            notes: 'Me respondieron el correo',
          },
        ],
      },
    },
  });

  // 2. Una postulación "Estancada" (para probar alertas de 11 dias)
  const fechaAntigua = new Date();
  fechaAntigua.setDate(fechaAntigua.getDate() - 15);

  await prisma.application.create({
    data: {
      companyName: 'Startup Tech',
      positionName: 'Fullstack Engineer',
      postulationPlatform: 'Empresa Career Site',
      status: StatusType.SOLICITADO,
      subStatus: SubStatusType.VISTO,
      postulatedAt: fechaAntigua,
      lastActivity: fechaAntigua, // Forzamos la fecha para que parezca estancada
      notes: 'Vieron mi CV hace 15 días pero no han dicho nada.',
    },
  });

  // 3. Un caso de Estafa (Pirata)
  await prisma.application.create({
    data: {
      companyName: 'Empresa Sospechosa X',
      postulationPlatform: 'Indeed',
      positionName: 'React Developer',
      status: StatusType.ESTAFA,
      subStatus: SubStatusType.PIRATA,
      notes:
        'Me pidieron registrarme en una web de criptomonedas para continuar. Bloqueado.',
    },
  });

  // 4. Una solicitud rechazada
  await prisma.application.create({
    data: {
      companyName: 'Amazon',
      postulationPlatform: 'LinkedIn',
      positionName: 'Software Engineer',
      status: StatusType.RECHAZADO,
      subStatus: SubStatusType.CV_RECHAZADO,
      notes: 'No pasé el primer filtro de ATS.',
    },
  });

  console.log('Seed finalizado con éxito.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
