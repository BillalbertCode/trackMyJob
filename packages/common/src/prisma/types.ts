import { Prisma } from '../generated/prisma/client';

// Applications
export const applicationWithLogs = {
  include: {
    auditLogs: true,
  },
} satisfies Prisma.ApplicationDefaultArgs;

export type ApplicationWithLogs = Prisma.ApplicationGetPayload<
  typeof applicationWithLogs
>;

// Omit Logs for getAll of Applications
export type ApplicationWithCompanyStats = Omit<
  ApplicationWithLogs,
  'auditLogs'
> & {
  auditLogs?: ApplicationWithLogs['auditLogs'];
  totalCompanyPostulations: number;
  companyIsRepeated: boolean;
};
