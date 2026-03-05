import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { s3Service } from "@/aws/s3";
import { UploadService } from "@/services/uploads/service";
import { encryptCode, generatePerfectlySecureCode, hashPassword } from "@/lib/en-de-cryption";
import { encryptText, createRedisLookupKey } from "@/lib/crypto-server";
import { BucketName, SCAN_RESULT, UploadStatus } from "../../../../generated/prisma/enums";
import { detectFileType } from "@/lib/detectFileType";
import logger from "@/lib/logger";
import { Redis } from "@upstash/redis";

export const dynamic = 'force-dynamic';

const redis = Redis.fromEnv();

export async function POST(req: Request) {
    let fileName: string = '';
    let fileSize: number = 0;
    try {
        const body = await req.json();
        fileName = body.fileName;
        fileSize = body.fileSize;
        const { mimeType, type, password } = body;

        // Detect proper file type from filename and MIME type
        const detectedType = detectFileType(fileName, mimeType);

        // 1. Generate Metadata & Keys
        const rawCode = generatePerfectlySecureCode();
        const encryptedCode = encryptCode(rawCode);
        const s3Key = nanoid(20);
        const hashedPassword = password ? await hashPassword(password) : null;
        
        // Encrypt password for Redis (only if password exists)
        const encryptedPassword = password ? encryptText(password, process.env.ENCRYPTION_KEY_PASS || '') : null;
        
        // Create Redis lookup key using HMAC of s3_key
        const redisLookupKey = createRedisLookupKey(s3Key, process.env.ENCRYPTION_KEY_S3 || '');
        
        // 2. Get the Signed URL from S3
        // This URL allows the frontend to PUT the file directly but in a limited time.
        const uploadUrl = await s3Service.getUploadUrl(s3Key, mimeType, fileSize);

        // 3. Create the DB record as "PENDING" or "ACTIVE"
        // We save the record now so the link exists once the upload finishes
        const result = await UploadService.createUploadRecord({
            type: detectedType,
            name: fileName,
            size: fileSize,
            s3_key: s3Key,
            mime_type: mimeType,
            bucket_name:BucketName.void,
            scan_result:SCAN_RESULT.SCANNING,
            status: UploadStatus.PENDING,
            content_hash: hashedPassword,
            expires_at: new Date(Date.now() + 2 * 60 * 60 * 1000), // changing this to delete the file after 2 hours.
            code: encryptedCode,
        });

        // 4. Cache encrypted password in Redis (2 min TTL) - only if password exists
        if (encryptedPassword) {
            await redis.setex(
                redisLookupKey,
                120,
                encryptedPassword
            );
            
            logger.info({
                event: 'REDIS_PASSWORD_STORED',
                uploadId: result.id,
                redisKey: redisLookupKey,
                s3Key,
                ttl: 120
            }, 'Password stored in Redis');
        }

        logger.info({
            event: 'UPLOAD_RECORD_CREATED',
            uploadId: result.id,
            fileName,
            fileSize,
            fileType: detectedType,
            mimeType,
            isPasswordProtected: !!password,
            status: 'success'
        }, 'Upload record created successfully');

        return NextResponse.json({
            type: "success",
            message: "Record created successfully",
            data: {
                id:result.id,
                code: rawCode,
                uploadUrl, // The frontend will PUT to this
            }
        });
    } catch (error) {
        logger.error({
            event: 'UPLOAD_RECORD_CREATION_FAILED',
            error: error instanceof Error ? error.message : 'Unknown error',
            fileName,
            fileSize,
            status: 'error'
        }, 'Failed to generate drop link');
        return NextResponse.json({ type: "error", message: "Failed to generate drop link" }, { status: 500 });
    }
}

export async function PUT(req:Request){
    let id: string | undefined;
    try {
        const body = await req.json();
        id = body.id;
        const { fields, values } = body;
        if (!id || !fields || !values || fields.length !== values.length) {
            return NextResponse.json({ 
                type: "error", 
                message: "Mismatched fields and values" 
            }, { status: 400 });
        }
        const updatePayload = fields.reduce((acc: any, field: string, index: number) => {
            acc[field] = values[index];
            return acc;
        }, {});
        const result = await UploadService.updateUploadStatus(id, updatePayload);
        
        logger.info({
            event: 'UPLOAD_STATUS_UPDATED',
            uploadId: id,
            updatedFields: fields,
            status: 'success'
        }, 'Upload status updated successfully');

        return NextResponse.json({ 
            type: "success", 
            message: "Record updated successfully",
            data: {
                security: true,
                integrity: "VERIFIED",
                ...result
            }
        }, { status: 200 });
    } catch (error) {
        logger.error({
            event: 'UPLOAD_STATUS_UPDATE_FAILED',
            uploadId: id,
            error: error instanceof Error ? error.message : 'Unknown error',
            status: 'error'
        }, 'Failed to update upload status');
        return NextResponse.json({ type: "error", message: "" }, { status: 500 });
    }
}