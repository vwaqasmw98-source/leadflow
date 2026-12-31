/*
  Warnings:

  - A unique constraint covering the columns `[savedLeadId]` on the table `lead_note` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "lead_note" ADD COLUMN     "savedLeadId" INTEGER;

-- AlterTable
ALTER TABLE "session" ADD COLUMN     "leadId" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "lead_note_savedLeadId_key" ON "lead_note"("savedLeadId");

-- AddForeignKey
ALTER TABLE "lead_note" ADD CONSTRAINT "lead_note_savedLeadId_fkey" FOREIGN KEY ("savedLeadId") REFERENCES "saved_lead"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session" ADD CONSTRAINT "session_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "lead"("id") ON DELETE SET NULL ON UPDATE CASCADE;
