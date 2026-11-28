-- CreateEnum
CREATE TYPE "TestType" AS ENUM ('DAILY', 'GENETIC_CONTEXT', 'HEALTH_HISTORY');

-- CreateTable
CREATE TABLE "TestResponse" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "type" "TestType" NOT NULL,
    "day" TEXT NOT NULL,
    "dataEncrypted" BYTEA NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "TestResponse_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TestResponse_userId_type_day_key" ON "TestResponse"("userId", "type", "day");

-- AddForeignKey
ALTER TABLE "TestResponse" ADD CONSTRAINT "TestResponse_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
