import {S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, DeleteObjectsCommand} from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import { Upload } from "@aws-sdk/lib-storage";
import logger from "@/lib/logger";

const s3 = new S3Client({
    region:process.env.AWS_REGION!,
    credentials:{
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!
    },
});

export const s3Service = {
    /**
     * Service for uploading file on S3 bucket. 
     * @param key : string
     * @param body : Buffer | Uint8Array
     * @param mimeType : string
     * @returns 
     */
    async uploadFile(key: string, body: any, mimeType: string) {
        try {
            const parallelUploads3 = new Upload({
                client: s3,
                params: {
                    Bucket: process.env.S3_BUCKET_NAME!,
                    Key: key,
                    Body: body,
                    ContentType: mimeType,
                },
                partSize: 1024 * 1024 * 5, 
                queueSize: 4, 
            });

            const result = await parallelUploads3.done();
            
            logger.info({
                event: 'S3_UPLOAD_SUCCESS',
                s3Key: key,
                mimeType,
                status: 'success'
            }, 'File uploaded to S3');
            
            return result;
        } catch (error) {
            logger.error({
                event: 'S3_UPLOAD_FAILED',
                s3Key: key,
                mimeType,
                error: error instanceof Error ? error.message : 'Unknown error',
                status: 'error'
            }, 'Failed to upload file to S3');
            throw error;
        }
    },

    /**
     * Gets a signed URL on which we are uploading directly from the frontend to improvise speed
     * @param key 
     * @param mimeType 
     * @param fileSize 
     * @returns 
     */
    async getUploadUrl(key: string, mimeType: string, fileSize: number){
        try {
            const command = new PutObjectCommand({
                Bucket: process.env.S3_BUCKET_NAME!,
                Key: key,
                ContentType: mimeType,
                ContentLength: fileSize,
            });
            const url = await getSignedUrl(s3, command, {expiresIn:900});
            
            logger.info({
                event: 'S3_UPLOAD_URL_GENERATED',
                s3Key: key,
                fileSize,
                mimeType,
                expiresIn: 900,
                status: 'success'
            }, 'S3 upload URL generated');
            
            return url;
        } catch (error) {
            logger.error({
                event: 'S3_UPLOAD_URL_FAILED',
                s3Key: key,
                error: error instanceof Error ? error.message : 'Unknown error',
                status: 'error'
            }, 'Failed to generate S3 upload URL');
            throw error;
        }
    },

    /**
     * Generates a signed url which can be downloaded temporarily within 15 min
     * @param key : string
     * @returns 
     */
    async getDownloadUrl(key: string){
        try {
            const command = new GetObjectCommand({
                Bucket:process.env.S3_BUCKET_NAME,
                Key: key
            });
            const url = await getSignedUrl(s3, command, {expiresIn:900});
            
            logger.info({
                event: 'S3_DOWNLOAD_URL_GENERATED',
                s3Key: key,
                expiresIn: 900,
                status: 'success'
            }, 'S3 download URL generated');
            
            return url;
        } catch (error) {
            logger.error({
                event: 'S3_DOWNLOAD_URL_FAILED',
                s3Key: key,
                error: error instanceof Error ? error.message : 'Unknown error',
                status: 'error'
            }, 'Failed to generate S3 download URL');
            throw error;
        }
    },


    /**
     * Used for the clean up after the expiry date.
     * @param key : string
     * @returns 
     */
    async deleteFile(key: string){
        try {
            const command = new DeleteObjectCommand({
                Bucket: process.env.S3_BUCKET_NAME,
                Key: key,
            });
            const result = await s3.send(command);
            
            logger.info({
                event: 'S3_FILE_DELETED',
                s3Key: key,
                status: 'success'
            }, 'File deleted from S3');
            
            return result;
        } catch (error) {
            logger.error({
                event: 'S3_FILE_DELETE_FAILED',
                s3Key: key,
                error: error instanceof Error ? error.message : 'Unknown error',
                status: 'error'
            }, 'Failed to delete file from S3');
            throw error;
        }
    },

    /**
     * Used for the batch deletion of the s3 files; for speed deletions.
     * @param keys 
     * @returns 
     */
    async deleteFiles(keys: string[]) {
        if (keys.length === 0) return;

        try {
            const command = new DeleteObjectsCommand({
                Bucket: process.env.S3_BUCKET_NAME,
                Delete: {
                    Objects: keys.map(key => ({ Key: key })),
                    Quiet: true,
                },
            });
            const result = await s3.send(command);
            
            logger.info({
                event: 'S3_BATCH_DELETE_SUCCESS',
                fileCount: keys.length,
                status: 'success'
            }, `Batch deleted ${keys.length} files from S3`);
            
            return result;
        } catch (error) {
            logger.error({
                event: 'S3_BATCH_DELETE_FAILED',
                fileCount: keys.length,
                error: error instanceof Error ? error.message : 'Unknown error',
                status: 'error'
            }, 'Failed to batch delete files from S3');
            throw error;
        }
    },

}