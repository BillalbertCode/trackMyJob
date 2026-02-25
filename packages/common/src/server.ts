// (entrypoint de servidor)
export { prisma } from './prisma/client';
export * from './generated/prisma/client';
export * from './generated/prisma/enums';
export * from './generated/prisma/models';
export * from './prisma/types';
export * from './contracts/common/pagination.interface';
export * from './validation/application.schema';