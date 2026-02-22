-- CreateEnum
CREATE TYPE "UploadType" AS ENUM ('RAW_TEXT', 'IMAGE', 'CODE', 'ARCHIVED_BLOB', 'TEXT_FILE', 'PDF_FILE', 'UNKNOWN_BINARY');

-- CreateTable
CREATE TABLE "Upload" (
    "id" UUID NOT NULL,
    "type" "UploadType" NOT NULL,
    "name" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "s3_key" TEXT NOT NULL,
    "content_hash" TEXT,
    "mime_type" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Upload_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SystemTelemetry" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "total_uploads" INTEGER NOT NULL DEFAULT 0,
    "raw_text_count" INTEGER NOT NULL DEFAULT 0,
    "image_count" INTEGER NOT NULL DEFAULT 0,
    "code_count" INTEGER NOT NULL DEFAULT 0,
    "archive_count" INTEGER NOT NULL DEFAULT 0,
    "text_file_count" INTEGER NOT NULL DEFAULT 0,
    "pdf_count" INTEGER NOT NULL DEFAULT 0,
    "unknown_count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "SystemTelemetry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Upload_s3_key_key" ON "Upload"("s3_key");
