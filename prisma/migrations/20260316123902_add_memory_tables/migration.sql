-- CreateEnum
CREATE TYPE "MemorySourceType" AS ENUM ('report', 'document', 'recording', 'transcript', 'upload');

-- CreateTable
CREATE TABLE "MemoryDocument" (
    "id" TEXT NOT NULL,
    "sourceType" "MemorySourceType" NOT NULL,
    "sourceId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT,
    "contentHash" TEXT,
    "date" TIMESTAMP(3),
    "author" TEXT,
    "wordCount" INTEGER NOT NULL DEFAULT 0,
    "chunkCount" INTEGER NOT NULL DEFAULT 0,
    "language" TEXT NOT NULL DEFAULT 'fr',
    "indexedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MemoryDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MemoryChunk" (
    "id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "chunkIndex" INTEGER NOT NULL,
    "section" TEXT,
    "tokenCount" INTEGER NOT NULL DEFAULT 0,
    "memoryDocumentId" TEXT NOT NULL,
    "sourceType" "MemorySourceType" NOT NULL,
    "sourceId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MemoryChunk_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MemoryDocument_sourceType_idx" ON "MemoryDocument"("sourceType");

-- CreateIndex
CREATE INDEX "MemoryDocument_date_idx" ON "MemoryDocument"("date");

-- CreateIndex
CREATE UNIQUE INDEX "MemoryDocument_sourceType_sourceId_key" ON "MemoryDocument"("sourceType", "sourceId");

-- CreateIndex
CREATE INDEX "MemoryChunk_memoryDocumentId_idx" ON "MemoryChunk"("memoryDocumentId");

-- CreateIndex
CREATE INDEX "MemoryChunk_sourceType_idx" ON "MemoryChunk"("sourceType");

-- CreateIndex
CREATE INDEX "MemoryChunk_sourceId_idx" ON "MemoryChunk"("sourceId");

-- AddForeignKey
ALTER TABLE "MemoryChunk" ADD CONSTRAINT "MemoryChunk_memoryDocumentId_fkey" FOREIGN KEY ("memoryDocumentId") REFERENCES "MemoryDocument"("id") ON DELETE CASCADE ON UPDATE CASCADE;
