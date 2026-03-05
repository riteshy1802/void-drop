// This contains all the business logic for the uploads ie the files.
// Contains all the Database operations NO CONTROLLERS! 

import prisma from "@/lib/prisma";
import { UploadStatus, UploadType, BucketName, SCAN_RESULT } from "../../../generated/prisma/enums";
import { MetricsService } from "../metrics/service";
import { s3Service } from "@/aws/s3";
import { verifyPassword } from "@/lib/en-de-cryption";
import logger from "@/lib/logger";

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
        bucket_name: BucketName
        scan_result: SCAN_RESULT
        code: string;
      }) {
        try {
            const upload = await prisma.upload.create({ data });
            await MetricsService.updateMetrics(data.type);
            
            logger.info({
                event: 'DB_UPLOAD_CREATED',
                uploadId: upload.id,
                fileName: data.name,
                fileSize: data.size,
                fileType: data.type,
                status: 'success'
            }, 'Upload record created in database');
            
            return upload;
        } catch (error) {
            logger.error({
                event: 'DB_UPLOAD_CREATE_FAILED',
                fileName: data.name,
                fileSize: data.size,
                error: error instanceof Error ? error.message : 'Unknown error',
                status: 'error'
            }, 'Failed to create upload record');
            throw error;
        }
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
        try {
            const upload = await prisma.upload.findUnique({
                where:{code:code},
                select:{content_hash:true, status:true}
            });
            
            if (!upload) {
                logger.warn({
                    event: 'DB_UPLOAD_NOT_FOUND',
                    code: code.substring(0, 8) + '...',
                    status: 'not_found'
                }, 'Upload not found for code');
                return {
                    exists: false,
                    isProtected: false,
                    status: null
                };
            }
            
            return {
                exists: true,
                isProtected: !!upload.content_hash && upload.content_hash.length > 0,
                status: upload.status
            };
        } catch (error) {
            logger.error({
                event: 'DB_PASSWORD_CHECK_FAILED',
                code: code.substring(0, 8) + '...',
                error: error instanceof Error ? error.message : 'Unknown error',
                status: 'error'
            }, 'Failed to check password requirement');
            throw error;
        }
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

        if(!upload) {
            logger.warn({
                event: 'DB_UPLOAD_DELETE_NOT_FOUND',
                uploadId: id,
                status: 'not_found'
            }, 'Upload not found for deletion');
            return {success:false, message:"Upload not found!"};
        }

        try{
            await prisma.$transaction(async(tx)=>{
                await tx.upload.delete({
                    where:{id:id}
                });
                await MetricsService.shredDocumentMetricsUpdate(tx);
            });
            
            await s3Service.deleteFile(upload.s3_key);
            await prisma.upload.delete({
                where: { id: id }
            });
            
            try {
                await s3Service.deleteFile(upload.s3_key);
                
                logger.info({
                    event: 'DB_UPLOAD_DELETED',
                    uploadId: id,
                    s3Key: upload.s3_key,
                    status: 'success'
                }, 'Upload shredded successfully');
            } catch (s3Error) {
                logger.error({
                    event: 'S3_ORPHAN_FILE_DETECTED',
                    uploadId: id,
                    s3Key: upload.s3_key,
                    error: s3Error instanceof Error ? s3Error.message : 'Unknown error',
                    status: 'warning'
                }, `Orphaned S3 file detected: ${upload.s3_key}`);
            }
            return { success: true, message: "Shredded successfully" };
        }catch(error){
            logger.error({
                event: 'DB_UPLOAD_DELETE_FAILED',
                uploadId: id,
                error: error instanceof Error ? error.message : 'Unknown error',
                status: 'error'
            }, 'Failed to shred upload');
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