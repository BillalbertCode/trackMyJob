/*
  Warnings:

  - You are about to drop the column `app_name_found` on the `applications` table. All the data in the column will be lost.
  - You are about to drop the column `app_name_postulated` on the `applications` table. All the data in the column will be lost.
  - Added the required column `position_name` to the `applications` table without a default value. This is not possible if the table is not empty.
  - Added the required column `postulation_platform` to the `applications` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "applications" DROP COLUMN "app_name_found",
DROP COLUMN "app_name_postulated",
ADD COLUMN     "platform_found" TEXT,
ADD COLUMN     "position_name" TEXT NOT NULL,
ADD COLUMN     "postulation_platform" TEXT NOT NULL;
