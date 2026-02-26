import {S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, DeleteObjectsCommand} from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import { Upload } from "@aws-sdk/lib-storage";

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
        const parallelUploads3 = new Upload({
            client: s3,
            params: {
                Bucket: process.env.S3_BUCKET_NAME!,
                Key: key,
                Body: body,
                ContentType: mimeType,
            },
            // Optional: fine-tune part size for speed (e.g., 5MB parts)
            partSize: 1024 * 1024 * 5, 
            queueSize: 4, 
        });

        return await parallelUploads3.done();
    },

    /**
     * Gets a signed URL on which we are uploading directly from the frontend to improvise speed
     * @param key 
     * @param mimeType 
     * @param fileSize 
     * @returns 
     */
    async getUploadUrl(key: string, mimeType: string, fileSize: number){
        const command = new PutObjectCommand({
            Bucket: process.env.S3_BUCKET_NAME!,
            Key: key,
            ContentType: mimeType,
            ContentLength: fileSize, // If the fileSize differs, S3 wont accept the file.
        });
        return getSignedUrl(s3, command, {expiresIn:900});
    },

    /**
     * Generates a signed url which can be downloaded temporarily within 15 min
     * @param key : string
     * @returns 
     */
    async getDownloadUrl(key: string){
        const command = new GetObjectCommand({
            Bucket:process.env.S3_BUCKET_NAME,
            Key: key
        });
        return getSignedUrl(s3, command, {expiresIn:900});
    },


    /**
     * Used for the clean up after the expiry date.
     * @param key : string
     * @returns 
     */
    async deleteFile(key: string){
        const command = new DeleteObjectCommand({
            Bucket: process.env.S3_BUCKET_NAME,
            Key: key,
        });
        return s3.send(command);
    },

    /**
     * Used for the batch deletion of the s3 files; for speed deletions.
     * @param keys 
     * @returns 
     */
    async deleteFiles(keys: string[]) {
        if (keys.length === 0) return;

        const command = new DeleteObjectsCommand({
            Bucket: process.env.S3_BUCKET_NAME,
            Delete: {
                Objects: keys.map(key => ({ Key: key })),
                Quiet: true, // Prevents S3 from sending back a massive list of successful deletions
            },
        });
        return s3.send(command);
    },

}