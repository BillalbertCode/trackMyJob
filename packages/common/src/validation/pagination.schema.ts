import { z } from "zod";
import { StatusType, SubStatusType } from "../generated/prisma/enums";

export const PaginationParamsSchema = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
  order: z.enum(["asc", "desc"]).default("desc"),
  search: z.string().trim().optional(),
  status: z.enum(StatusType).optional(),
  subStatus: z.enum(SubStatusType).optional(),
});

export type PaginationParamsInput = z.input<typeof PaginationParamsSchema>;
export type PaginationParamsOutput = z.output<typeof PaginationParamsSchema>;
