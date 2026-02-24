import { encryptCode } from "@/lib/en-de-cryption";
import { UploadService } from "@/services/uploads/service";
import { NextResponse } from "next/server";

export async function POST(req:Request, {params} : { params: Promise<{ code: string }> }){
    // Expected Output :
    // {
    //     "isProtected": false
    // } 
    const {code} = await params;
    console.log("Received a request for CODE : ", code);
    const encryptedCode = encryptCode(code); // encrypt the raw code and check in the DB.
    const {exists,isProtected} = await UploadService.needsPassword(encryptedCode);
    
    if (!exists) {
        return NextResponse.json({ error: "Upload not found" }, { status: 404 });
    }
    
    const responsePayload = {
        isProtected
    };
    return NextResponse.json(responsePayload);
}