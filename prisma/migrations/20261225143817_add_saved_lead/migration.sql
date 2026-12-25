-- CreateTable
CREATE TABLE "saved_lead" (
    "id" SERIAL NOT NULL,
    "data" JSONB NOT NULL,
    "uniqueKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "saved_lead_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "saved_lead_userId_idx" ON "saved_lead"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "saved_lead_userId_uniqueKey_key" ON "saved_lead"("userId", "uniqueKey");

-- AddForeignKey
ALTER TABLE "saved_lead" ADD CONSTRAINT "saved_lead_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
