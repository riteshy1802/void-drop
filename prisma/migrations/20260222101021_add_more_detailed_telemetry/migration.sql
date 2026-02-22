/*
  Warnings:

  - You are about to drop the column `image_count` on the `SystemTelemetry` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "SystemTelemetry" DROP COLUMN "image_count",
ADD COLUMN     "audio_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "config_file_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "data_struct_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "executable_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "image_raster_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "image_vector_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "markdown_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "sql_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "video_count" INTEGER NOT NULL DEFAULT 0;
