/*
  Warnings:

  - The values [IMAGE,CODE,PDF_FILE] on the enum `UploadType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "UploadType_new" AS ENUM ('RAW_TEXT', 'TEXT_FILE', 'SOURCE_CODE', 'MARKDOWN', 'DATA_STRUCTURE', 'CONFIG_FILE', 'IMAGE_RASTER', 'IMAGE_VECTOR', 'PDF_DOCUMENT', 'AUDIO_PAYLOAD', 'VIDEO_CLIP', 'ARCHIVED_BLOB', 'EXECUTABLE', 'DATABASE_SQL', 'UNKNOWN_BINARY');
ALTER TABLE "Upload" ALTER COLUMN "type" TYPE "UploadType_new" USING ("type"::text::"UploadType_new");
ALTER TYPE "UploadType" RENAME TO "UploadType_old";
ALTER TYPE "UploadType_new" RENAME TO "UploadType";
DROP TYPE "public"."UploadType_old";
COMMIT;
