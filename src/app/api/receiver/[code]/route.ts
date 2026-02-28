import { encryptCode } from "@/lib/en-de-cryption";
import { UploadService } from "@/services/uploads/service";
import { NextResponse } from "next/server";
import logger from "@/lib/logger";

// We will be passing the code from params, and password via formData.
export async function POST(req:Request, {params} : { params: Promise<{ code: string }> }){
    const {code} = await params;
    const formData = await req.formData();
    const password = formData.get("password") as string | null;
    
    try {
        const encryptedCode = encryptCode(code);
        const {isProtected} = await UploadService.needsPassword(encryptedCode);
        
        if (isProtected) {
            if (!password) {
                logger.warn({
                    event: 'FILE_DOWNLOAD_PASSWORD_REQUIRED',
                    code: code.substring(0, 8) + '...',
                    status: 'unauthorized'
                }, 'Password required for protected file');
                return NextResponse.json(
                    { message: "Password required" },
                    { status: 401 }
                );
            }
            const isCorrect = await UploadService.isCorrectPassword(encryptedCode, password);
            if (!isCorrect) {
                logger.warn({
                    event: 'FILE_DOWNLOAD_INVALID_PASSWORD',
                    code: code.substring(0, 8) + '...',
                    status: 'unauthorized'
                }, 'Invalid password provided');
                return NextResponse.json(
                    { message: "Invalid password" },
                    { status: 401 }
                );
            }
        }
        
        const uploadData = await UploadService.getPublicFileUrl(encryptedCode);
        
        if (!uploadData) {
            logger.warn({
                event: 'FILE_DOWNLOAD_NOT_FOUND',
                code: code.substring(0, 8) + '...',
                status: 'not_found'
            }, 'Upload not found');
            return NextResponse.json({ error: "Upload not found" }, { status: 404 });
        }
        
        if (uploadData.status !== 'COMPLETED') {
            logger.warn({
                event: 'FILE_DOWNLOAD_INCOMPLETE',
                code: code.substring(0, 8) + '...',
                uploadStatus: uploadData.status,
                status: 'incomplete'
            }, 'Upload incomplete');
            return NextResponse.json({ 
                error: "Upload incomplete",
                message: "The upload of this data was not complete. Ask sender to resend."
            }, { status: 400 });
        }
        
        logger.info({
            event: 'FILE_DOWNLOAD_SUCCESS',
            code: code.substring(0, 8) + '...',
            fileName: uploadData.name,
            fileSize: uploadData.size,
            fileType: uploadData.type,
            isPasswordProtected: isProtected,
            status: 'success'
        }, 'File download URL generated successfully');
        
        return NextResponse.json({
            type: "success",
            data: uploadData
        });
    } catch (error) {
        logger.error({
            event: 'FILE_DOWNLOAD_FAILED',
            code: code.substring(0, 8) + '...',
            error: error instanceof Error ? error.message : 'Unknown error',
            status: 'error'
        }, 'File download failed');
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}