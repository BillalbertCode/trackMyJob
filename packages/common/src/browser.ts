// (entrypoint “safe” para frontend)
export * from './generated/prisma/browser'; // types and enums without PrismaClient
export * from './generated/prisma/enums';
export * from './generated/prisma/models';
export * from './validation/application.schema';