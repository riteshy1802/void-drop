// This contains all the business logic for the uploads ie the files.
// Contains all the Database operations NO CONTROLLERS! 

import prisma from "@/lib/prisma";
import { UploadStatus, UploadType } from "../../../generated/prisma/enums";
import { MetricsService } from "../metrics/service";
import { s3Service } from "@/aws/s3";
import { verifyPassword } from "@/lib/en-de-cryption";

export const UploadService = {
    async createUploadRecord(data: {
        type: UploadType;
        name: string;
        size: number;
        s3_key: string;
        mime_type: string;
        status: UploadStatus;
        expires_at: Date;
        content_hash?: string | null;
        code: string;
      }) {
        const upload = await prisma.upload.create({ data });
        await MetricsService.updateMetrics(data.type);
        return upload;
    },

    /**
        * First code + Encryption = encryption_code which will be your input here.  
        * Fetches from the Database, using the code which needs to be encrypted first before passing to function
        * encryptedCode: string
        * @returns Upload object
    */
    async getUploadById(encryptedCode:string) {
        const upload = await prisma.upload.findUnique({
            where: { code: encryptedCode },
            select: {
                id: true,
                name: true,
                size: true,
                mime_type: true,
                created_at: true,
                expires_at: true,
                content_hash:true,
                // s3_key: true, // dont send this yet.
                type: true
            }
        })
        if(upload){
            return upload
        }
        return null
    },

    /**
     * Used for getting s3 key for the generation of the s3 presigned URL for the download.
     * @param code 
     * @returns 
     */
    async getS3Key(code:string){
        const upload = await prisma.upload.findUnique({
            where:{code:code},
            select:{
                id: true,
                name: true,
                size: true,
                mime_type: true,
                created_at: true,
                expires_at: true,
                type: true,
                s3_key: true,
                status: true,
            }
        })
        return upload;
    },

    /**
     * Returns file metadata with s3_key (CloudFront URL constructed client-side)
     * @param code 
     * @returns 
     */
    async getPublicFileUrl(code:string){
        const upload = await prisma.upload.findUnique({
            where:{code:code},
            select:{
                id: true,
                name: true,
                size: true,
                mime_type: true,
                created_at: true,
                expires_at: true,
                type: true,
                s3_key: true,
                status: true,
                content_hash: true,
            }
        });
        
        if (!upload) return null;
        
        const isProtected = !!upload.content_hash && upload.content_hash.length > 0;
        const { content_hash, ...uploadWithoutHash } = upload;
        
        return {
            ...uploadWithoutHash,
            isProtected
        };
    },
    
    /**
     * Used for verifying it needs a password for the decryption or not.
     * @param code 
     * @returns 
     */
    async needsPassword(code:string){
        const upload = await prisma.upload.findUnique({
            where:{code:code},
            select:{content_hash:true, status:true}
        });
        if (!upload) {
            console.log("Upload not found for code:", code);
            return {
                exists: false,
                isProtected: false,
                status: null
            };
        }
        console.log("Upload found for code:", code, upload);
        return {
            exists: true,
            isProtected: !!upload.content_hash && upload.content_hash.length > 0,
            status: upload.status
        };
    },

    /**
     * Used to validate the password if correct
     * @param code 
     * @param password 
     * @returns 
     */
    async isCorrectPassword(code:string, password:string){
        const upload = await prisma.upload.findUnique({
            where:{code:code},
            select:{content_hash:true}
        });
        
        if (!upload?.content_hash) {
            return false;
        }
        
        return await verifyPassword(password, upload.content_hash);
    },

    /**
        * This function deletes the upload from the database and the s3 bucket  
        * Reason : Avoid orphans
    */
    async deleteUploadById(id:string){
        const upload = await prisma.upload.findUnique({
            where:{id:id},
            select:{s3_key:true, id:true}
        });

        if(!upload) return {success:false, message:"Upload not found!"};

        try{
            await prisma.$transaction(async(tx)=>{
                await tx.upload.delete({
                    where:{id:id}
                });
                await MetricsService.shredDocumentMetricsUpdate(tx);
            })
            await s3Service.deleteFile(upload.s3_key);
            await prisma.upload.delete({
                where: { id: id }
            });
            try {
                await s3Service.deleteFile(upload.s3_key);
            } catch (s3Error) {
                // CRITICAL: The DB record is gone, but the file is still in S3.
                // In a production app, you'd send this to a "Cleanup Queue" or log it.
                console.warn(`Orphaned S3 file detected: ${upload.s3_key}. Manual cleanup needed.`);
            }
            return { success: true, message: "Shredded successfully" };
        }catch(error){
            console.error("Cleanup failed:", error);
            throw new Error("Failed to shred data properly");
        }
    },
    /**
     * Updates the upload record after S3 confirmation and returns specific metadata.
     * @param id The database ID of the record
     * @param payload Dynamic object of fields to update (e.g., { status: 'COMPLETED' })
     */
    async updateUploadStatus(id: string, payload: any) {
        return await prisma.upload.update({
            where: { 
                id: id 
            },
            data: payload,
            select:{
                id: true,
                name: true,
                size: true,
                mime_type: true,
                type: true,
                status: true,
                expires_at: true,
                created_at: true,
            }
        });
    }
}