-- CreateTable
CREATE TABLE "AccountDetails" (
    "userId" UUID NOT NULL,
    "dataEncrypted" BYTEA NOT NULL,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "AccountDetails_pkey" PRIMARY KEY ("userId")
);

-- AddForeignKey
ALTER TABLE "AccountDetails" ADD CONSTRAINT "AccountDetails_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
