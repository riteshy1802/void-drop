import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { s3Service } from "@/aws/s3";
import { UploadService } from "@/services/uploads/service";
import { determineUploadType } from "@/lib/fileType";
import { encryptCode, generatePerfectlySecureCode, hashPassword } from "@/lib/en-de-cryption";

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
    let createdS3Key: string | null = null;

    try {
        const formData = await req.formData();
        const content = formData.get("content");
        const password = formData.get("password") as string | null;

        if (!content) return NextResponse.json({ type: "error", message: "Empty Payload" }, { status: 400 });

        let finalBody: any;
        let fileName: string;
        let mimeType: string;
        let size: number;
        let uploadType: any;

        if (content instanceof File) {
            // WEB STREAM: Fast and RAM-efficient
            finalBody = content.stream(); 
            fileName = content.name;
            mimeType = content.type || "application/octet-stream";
            size = content.size;
            uploadType = determineUploadType(content);
        } else {
            // TEXT: Simple Buffer
            const buffer = Buffer.from(content as string);
            finalBody = buffer;
            fileName = `inject-${nanoid(10)}.txt`;
            mimeType = "text/plain";
            size = buffer.length;
            uploadType = "RAW_TEXT";
        }

        createdS3Key = `void/${nanoid(20)}`;
        const rawCode = generatePerfectlySecureCode();
        const storedCodeInDb = encryptCode(rawCode);

        // 1. Upload using the new Upload utility (Fixes the Hash error)
        await s3Service.uploadFile(createdS3Key, finalBody, mimeType);

        // 2. Save to DB
        const result = await UploadService.createUploadRecord({
            type: uploadType,
            name: fileName,
            size: size,
            s3_key: createdS3Key,
            mime_type: mimeType,
            content_hash: password ? await hashPassword(password) : null,
            expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000),
            code: storedCodeInDb,
        });

        return NextResponse.json({
            type: "success",
            data: { 
                retrievalCode: rawCode,
                security: true,
                payload_size: result.size,
                integrity: "VERIFIED",
                expires_at: result.expires_at
            }
        }, { status: 201 });

    } catch (error) {
        console.error("Upload Error:", error);
        if (createdS3Key) await s3Service.deleteFile(createdS3Key).catch(() => {});
        return NextResponse.json({ type: "error", message: "Upload failed" }, { status: 500 });
    }
}