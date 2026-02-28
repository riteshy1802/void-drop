import { encryptCode } from "@/lib/en-de-cryption";
import { UploadService } from "@/services/uploads/service";
import { NextResponse } from "next/server";
import logger from "@/lib/logger";

export async function POST(req:Request, {params} : { params: Promise<{ code: string }> }){
    const {code} = await params;
    
    try {
        const encryptedCode = encryptCode(code);
        const {exists, isProtected} = await UploadService.needsPassword(encryptedCode);
        
        if (!exists) {
            logger.warn({
                event: 'CODE_VERIFICATION_NOT_FOUND',
                code: code.substring(0, 8) + '...',
                status: 'not_found'
            }, 'Upload not found during verification');
            return NextResponse.json({ error: "Upload not found" }, { status: 404 });
        }
        
        logger.info({
            event: 'CODE_VERIFICATION_SUCCESS',
            code: code.substring(0, 8) + '...',
            isPasswordProtected: isProtected,
            status: 'success'
        }, 'Code verified successfully');
        
        return NextResponse.json({ isProtected });
    } catch (error) {
        logger.error({
            event: 'CODE_VERIFICATION_FAILED',
            code: code.substring(0, 8) + '...',
            error: error instanceof Error ? error.message : 'Unknown error',
            status: 'error'
        }, 'Code verification failed');
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}