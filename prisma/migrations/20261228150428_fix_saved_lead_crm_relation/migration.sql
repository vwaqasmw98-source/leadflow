/*
  Warnings:

  - You are about to drop the column `savedLeadId` on the `lead_note` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[savedLeadId]` on the table `lead` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "lead_note" DROP CONSTRAINT "lead_note_savedLeadId_fkey";

-- DropIndex
DROP INDEX "lead_note_savedLeadId_key";

-- AlterTable
ALTER TABLE "lead" ADD COLUMN     "savedLeadId" INTEGER;

-- AlterTable
ALTER TABLE "lead_note" DROP COLUMN "savedLeadId";

-- CreateIndex
CREATE UNIQUE INDEX "lead_savedLeadId_key" ON "lead"("savedLeadId");

-- AddForeignKey
ALTER TABLE "lead" ADD CONSTRAINT "lead_savedLeadId_fkey" FOREIGN KEY ("savedLeadId") REFERENCES "saved_lead"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- DropForeignKey
ALTER TABLE "session" DROP CONSTRAINT "session_leadId_fkey";

-- AlterTable
ALTER TABLE "session" DROP COLUMN "leadId";
