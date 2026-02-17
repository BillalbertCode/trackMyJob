-- CreateEnum
CREATE TYPE "StatusType" AS ENUM ('SOLICITADO', 'EN_PROCESO', 'RECHAZADO', 'ESTAFA');

-- CreateEnum
CREATE TYPE "SubStatusType" AS ENUM ('SOLICITADO', 'RA', 'VISTO', 'DESCARGADO', 'NO_RETENIDO', 'REITERACION', 'GMAIL_RESPONSE', 'OTHER_PROCESO', 'ENTREVISTA', 'ENTREVISTA_LVL2', 'RECORDATORIO', 'CONVERSACION', 'SOLICITUD_CERRADA', 'CV_RECHAZADO', 'NOT_RESPONSE', 'FANTASMA', 'FIRE', 'PIRATA');

-- CreateEnum
CREATE TYPE "LanguageType" AS ENUM ('ES', 'EN');

-- CreateEnum
CREATE TYPE "JobType" AS ENUM ('REMOTO', 'PRESENCIAL', 'HIBRIDO');

-- CreateTable
CREATE TABLE "applications" (
    "id" TEXT NOT NULL,
    "company_name" TEXT NOT NULL,
    "app_name_found" TEXT,
    "app_name_postulated" TEXT NOT NULL,
    "job_url" TEXT,
    "experience_required" INTEGER,
    "language" "LanguageType" NOT NULL DEFAULT 'ES',
    "salary_range" TEXT,
    "location" TEXT,
    "type_job" "JobType" NOT NULL DEFAULT 'REMOTO',
    "type_contract" TEXT,
    "about_job" TEXT,
    "user_score" INTEGER DEFAULT 0,
    "notes" TEXT,
    "cv_send" TEXT,
    "status" "StatusType" NOT NULL DEFAULT 'SOLICITADO',
    "sub_status" "SubStatusType" NOT NULL DEFAULT 'SOLICITADO',
    "offer_date" TIMESTAMP(3),
    "postulated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_activity" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "application_id" TEXT NOT NULL,
    "from_status" "StatusType",
    "to_status" "StatusType" NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;
