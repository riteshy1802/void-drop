import { s3Service } from "@/aws/s3";
import { encryptCode } from "@/lib/en-de-cryption";
import { UploadService } from "@/services/uploads/service";
import { NextResponse } from "next/server";

// We will be passing the code from params, and password via formData.
export async function POST(req:Request, {params} : { params: Promise<{ code: string }> }){
    const {code} = await params;
    const formData = await req.formData();
    const password = formData.get("password") as string | null;
    // This is the time to send the S3 Presigned URL to the User.
    const encryptedCode = encryptCode(code);
    const {isProtected} = await UploadService.needsPassword(encryptedCode);
    
    if (isProtected) {
        if (!password) {
            return NextResponse.json(
                { message: "Password required" },
                { status: 401 }
            );
        }
        const isCorrect = await UploadService.isCorrectPassword(encryptedCode, password);
        if (!isCorrect) {
          return NextResponse.json(
            { message: "Invalid password" },
            { status: 401 }
          );
        }
    }
    const uploadData = await UploadService.getS3Key(encryptedCode);
    
    if (!uploadData) {
        return NextResponse.json({ error: "Upload not found" }, { status: 404 });
    }
    
    if (uploadData.status !== 'COMPLETED') {
        return NextResponse.json({ 
            error: "Upload incomplete",
            message: "The upload of this data was not complete. Ask sender to resend."
        }, { status: 400 });
    }
    
    const {s3_key} = uploadData;
    const downloadUrl = await s3Service.getDownloadUrl(s3_key);

    return NextResponse.json({
        type: "success",
        data: {
            downloadUrl,
            ...uploadData
        }
    });
}