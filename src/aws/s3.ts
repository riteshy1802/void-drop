import {S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand} from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"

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
    async uploadFile(key:string, body:Buffer | Uint8Array, mimeType:string){
        const command = new PutObjectCommand({
            Bucket: process.env.S3_BUCKET_NAME!,
            Key:key,
            Body: body,
            ContentType: mimeType
        });
        const response = await s3.send(command);
        if (response.$metadata.httpStatusCode === 200) {
            return { success: true, key };
        }
        throw new Error("Upload failed");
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

}