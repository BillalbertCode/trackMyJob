-- AlterTable
ALTER TABLE "audit_logs" ADD COLUMN     "from_sub_status" "SubStatusType",
ADD COLUMN     "to_sub_status" "SubStatusType";
