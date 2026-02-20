import { z } from "zod";
import {
  StatusType,
  SubStatusType,
  LanguageType,
  JobType,
} from "../generated/prisma/enums";

export const CreateApplicationSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  positionName: z.string().min(1, "Position name is required"),
  platformFound: z.string().optional(),
  postulationPlatform: z.string().min(1, "Postulation platform is required"),
  jobUrl: z.url("Invalid URL").optional(),
  experienceRequired: z.number("Experience required must be a number").int("Experience required must be an integer").optional(),
  language: z.enum(LanguageType).optional(),
  salaryRange: z.string().optional(),
  location: z.string().optional(), // validate location on the future
  typeJob: z.enum(JobType).optional(),
  typeContract: z.string().optional(),
  aboutJob: z.string().optional(),
  userScore: z.number("User score must be a number").int().optional(),
  notes: z.string().optional(),
  cvSend: z.string().optional(),
  status: z.enum(StatusType).optional(),
  subStatus: z.enum(SubStatusType).optional(),
  offerDate: z.date("Invalid date format").optional(),
});

export type CreateApplicationInput = z.input<typeof CreateApplicationSchema>;
export type CreateApplication = z.output<typeof CreateApplicationSchema>;

export const UpdateApplicationSchema = CreateApplicationSchema.partial().extend({
  auditLogNotes: z.string().optional(),
});

export type UpdateApplication = z.output<typeof UpdateApplicationSchema>;