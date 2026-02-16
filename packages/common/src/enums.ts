import { z } from 'zod';

export const StatusType = {
  SOLICITADO: 'SOLICITADO',
  EN_PROCESO: 'EN_PROCESO',
  RECHAZADO: 'RECHAZADO',
  ESTAFA: 'ESTAFA'
} as const

export type StatusType = (typeof StatusType)[keyof typeof StatusType]


export const SubStatusType = {
  SOLICITADO: 'SOLICITADO',
  RA: 'RA',
  VISTO: 'VISTO',
  DESCARGADO: 'DESCARGADO',
  NO_RETENIDO: 'NO_RETENIDO',
  REITERACION: 'REITERACION',
  GMAIL_RESPONSE: 'GMAIL_RESPONSE',
  OTHER_PROCESO: 'OTHER_PROCESO',
  ENTREVISTA: 'ENTREVISTA',
  ENTREVISTA_LVL2: 'ENTREVISTA_LVL2',
  RECORDATORIO: 'RECORDATORIO',
  CONVERSACION: 'CONVERSACION',
  SOLICITUD_CERRADA: 'SOLICITUD_CERRADA',
  CV_RECHAZADO: 'CV_RECHAZADO',
  NOT_RESPONSE: 'NOT_RESPONSE',
  FANTASMA: 'FANTASMA',
  FIRE: 'FIRE',
  PIRATA: 'PIRATA'
} as const

export type SubStatusType = (typeof SubStatusType)[keyof typeof SubStatusType]


export const LanguageType = {
  ES: 'ES',
  EN: 'EN'
} as const

export type LanguageType = (typeof LanguageType)[keyof typeof LanguageType]


export const JobType = {
  REMOTO: 'REMOTO',
  PRESENCIAL: 'PRESENCIAL',
  HIBRIDO: 'HIBRIDO'
} as const

export type JobType = (typeof JobType)[keyof typeof JobType]

export interface CreateApplicationDto {
  companyName: string;
  positionName: string;
  platformFound?: string;
  postulationPlatform: string;
  jobUrl?: string;
  experienceRequired?: number;
  language?: LanguageType;
  salaryRange?: string;
  location?: string;
  typeJob?: JobType;
  typeContract?: string;
  aboutJob?: string;
  userScore?: number;
  notes?: string;
  cvSend?: string;
  status?: StatusType;
  subStatus?: SubStatusType;
  offerDate?: Date;
}

export const ApplicationSchema = z.object({
  companyName: z.string().min(1, 'El nombre de la empresa es requerido'),
  positionName: z.string().min(1, 'El nombre de la posición es requerido'),
  postulationPlatform: z.string().min(1, 'La plataforma de postulación es requerida'),
  jobUrl: z.url('La URL del trabajo debe ser válida').optional().or(z.literal('')),
  experienceRequired: z.number().int().min(0, "La experiencia debe ser un número positivo").optional().or(z.literal('')),
  userScore: z.number().optional().or(z.literal('')),
  language: z.enum(LanguageType).optional(),
  typeJob: z.enum(JobType).optional(),
  status: z.enum(StatusType).optional(),
  subStatus: z.enum(SubStatusType).optional(),
  offerDate: z.string().optional().or(z.literal('')),
  platformFound: z.string().optional(),
  salaryRange: z.string().optional(),
  location: z.string().optional(),
  typeContract: z.string().optional(),
  aboutJob: z.string().optional(),
  cvSend: z.string().optional(),
  notes: z.string().optional(),
});

export type IApplication = z.infer<typeof ApplicationSchema>;
