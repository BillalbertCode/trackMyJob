import { StatusType, SubStatusType } from "../../browser";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface PaginationParams {
  skip: number;
  take: number;
  orderBy: 'asc' | 'desc';
  search?: string;
  status?: StatusType;
  subStatus?: SubStatusType;
}
