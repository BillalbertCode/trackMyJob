import { PartialType } from '@nestjs/mapped-types';
import { CreateApplicationDto } from './create-application.dto';
import { IsOptional, IsString } from 'class-validator';

export class UpdateApplicationDto extends PartialType(CreateApplicationDto) {
  @IsString()
  @IsOptional()
  auditLogNotes?: string; // Nuevo campo para las notas del AuditLog
}
