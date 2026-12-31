-- DJ clips and photos sent through the private /clips page. Additive: two new tables.
-- The files themselves live in a private R2 bucket, never in this database.
CREATE TABLE "ClipVisit" (
    "id" TEXT NOT NULL,
    "keyHash" TEXT NOT NULL,
    "requestHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "locale" TEXT NOT NULL,
    "djName" TEXT NOT NULL,
    "venue" TEXT NOT NULL,
    "playedOn" TEXT NOT NULL,
    "note" TEXT,
    "consentVersion" TEXT NOT NULL,
    "clientHash" TEXT,
    "fetchedAt" TIMESTAMP(3),

    CONSTRAINT "ClipVisit_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ClipFile" (
    "id" TEXT NOT NULL,
    "visitId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "byteSize" INTEGER NOT NULL,
    "partSize" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'uploading',
    "storageKey" TEXT NOT NULL,
    "uploadId" TEXT,
    "contentType" TEXT,
    "etag" TEXT,

    CONSTRAINT "ClipFile_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ClipVisit_keyHash_key" ON "ClipVisit"("keyHash");
CREATE INDEX "ClipVisit_fetchedAt_createdAt_idx" ON "ClipVisit"("fetchedAt", "createdAt");
CREATE INDEX "ClipVisit_createdAt_idx" ON "ClipVisit"("createdAt");
CREATE UNIQUE INDEX "ClipFile_storageKey_key" ON "ClipFile"("storageKey");
CREATE UNIQUE INDEX "ClipFile_visitId_position_key" ON "ClipFile"("visitId", "position");
CREATE INDEX "ClipFile_status_idx" ON "ClipFile"("status");
ALTER TABLE "ClipFile" ADD CONSTRAINT "ClipFile_visitId_fkey" FOREIGN KEY ("visitId") REFERENCES "ClipVisit"("id") ON DELETE CASCADE ON UPDATE CASCADE;
