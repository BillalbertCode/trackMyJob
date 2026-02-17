import { z } from 'zod';
import {
  StatusType,
  SubStatusType,
  LanguageType,
  JobType,
} from './generated/prisma/enums';

// Schema principal mejorado
export const ApplicationSchema = z.object({
  companyName: z.string().min(1, 'El nombre de la empresa es requerido'),
  positionName: z.string().min(1, 'El nombre de la posición es requerido'),
  postulationPlatform: z.string().min(1, 'La plataforma de postulación es requerida'),
  
  // URL opcional que puede ser string vacío
  jobUrl: z.union([z.string().url('La URL del trabajo debe ser válida'), z.literal('')])
    .optional()
    .default(''),
  
  // Números opcionales con transformación
  experienceRequired: z.preprocess(
    (val) => (val === '' ? undefined : val),
    z.number().int().min(0, 'La experiencia debe ser un número positivo').optional()
  ),
  
  userScore: z.preprocess(
    (val) => (val === '' ? undefined : val),
    z.number().optional()
  ),
  
  // Campos con enums
  language: z.enum(LanguageType).optional(),
  typeJob: z.enum(JobType).optional(),
  status: z.enum(StatusType).optional(),
  subStatus: z.enum(SubStatusType).optional(),
  
  // Fechas
  offerDate: z.preprocess(
    (val) => (val === '' ? undefined : val),
    z.string().optional()
  ),
  
  // Campos de texto simples
  platformFound: z.string().optional(),
  salaryRange: z.string().optional(),
  location: z.string().optional(),
  typeContract: z.string().optional(),
  aboutJob: z.string().optional(),
  cvSend: z.string().optional(),
  notes: z.string().optional(),
  
}).strict(); // Añade .strict() para evitar campos no definidos

export type IApplication = z.infer<typeof ApplicationSchema>;

// Helpers útiles
export const validateApplication = (data: unknown) => {
  return ApplicationSchema.safeParse(data);
};

export const partialApplicationSchema = ApplicationSchema.partial();
export type IPartialApplication = z.infer<typeof partialApplicationSchema>;

// Ejemplo de schema para crear una aplicación (campos requeridos)
export const CreateApplicationSchema = ApplicationSchema.pick({
  companyName: true,
  positionName: true,
  postulationPlatform: true,
}).required();

export type ICreateApplication = z.infer<typeof CreateApplicationSchema>;