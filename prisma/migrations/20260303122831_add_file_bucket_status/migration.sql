-- CreateEnum
CREATE TYPE "BucketName" AS ENUM ('void', 'clean', 'suspicious');

-- CreateEnum
CREATE TYPE "SCAN_RESULT" AS ENUM ('SCANNING', 'SAFE', 'INFECTED', 'ERROR');

-- AlterTable
ALTER TABLE "Upload" ADD COLUMN     "bucket_name" "BucketName" NOT NULL DEFAULT 'void',
ADD COLUMN     "scan_result" "SCAN_RESULT" NOT NULL DEFAULT 'SCANNING';
