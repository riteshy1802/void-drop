/*
  Warnings:

  - The values [clean,suspicious] on the enum `BucketName` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "BucketName_new" AS ENUM ('void', 'cleanvoid', 'suspiciousvoid');
ALTER TABLE "public"."Upload" ALTER COLUMN "bucket_name" DROP DEFAULT;
ALTER TABLE "Upload" ALTER COLUMN "bucket_name" TYPE "BucketName_new" USING ("bucket_name"::text::"BucketName_new");
ALTER TYPE "BucketName" RENAME TO "BucketName_old";
ALTER TYPE "BucketName_new" RENAME TO "BucketName";
DROP TYPE "public"."BucketName_old";
ALTER TABLE "Upload" ALTER COLUMN "bucket_name" SET DEFAULT 'void';
COMMIT;
