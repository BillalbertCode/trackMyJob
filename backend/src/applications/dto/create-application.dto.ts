import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  IsInt,
  IsDate,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  StatusType,
  SubStatusType,
  LanguageType,
  JobType,
} from '@trackmyjob/common/src/generated/prisma/enums';

export class CreateApplicationDto {
  @IsString()
  @IsNotEmpty()
  companyName: string;

  @IsString()
  @IsNotEmpty()
  positionName: string;

  @IsString()
  @IsOptional()
  platformFound?: string;

  @IsString()
  @IsNotEmpty()
  postulationPlatform: string;

  @IsUrl()
  @IsOptional()
  jobUrl?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  experienceRequired?: number;

  @IsOptional()
  @IsEnum(LanguageType)
  language?: LanguageType;

  @IsString()
  @IsOptional()
  salaryRange?: string;

  @IsString()
  @IsOptional()
  location?: string;

  @IsOptional()
  @IsEnum(JobType)
  typeJob?: JobType;

  @IsString()
  @IsOptional()
  typeContract?: string;

  @IsString()
  @IsOptional()
  aboutJob?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  userScore?: number;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsString()
  @IsOptional()
  cvSend?: string;

  @IsEnum(StatusType)
  @IsOptional()
  status?: StatusType;

  @IsEnum(SubStatusType)
  @IsOptional()
  subStatus?: SubStatusType;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  offerDate?: Date;
}
