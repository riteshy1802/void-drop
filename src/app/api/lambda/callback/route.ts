import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import logger from "@/lib/logger";

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
    try {
        const authHeader = req.headers.get('authorization');
        const expectedKey = process.env.LAMBDA_SECRET_KEY;
        
        if (!authHeader || authHeader !== `Bearer ${expectedKey}`) {
            logger.warn({
                event: 'LAMBDA_UNAUTHORIZED',
                status: 'unauthorized'
            }, 'Unauthorized Lambda callback');
            
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { s3_key, status, bucket } = await req.json();

        if (!s3_key || !status) {
            return NextResponse.json({ error: "Missing fields" }, { status: 400 });
        }

        await prisma.upload.updateMany({
            where: { s3_key },
            data: {
                scan_result: status,
                bucket_name: bucket || 'void'
            }
        });

        logger.info({
            event: 'LAMBDA_CALLBACK_SUCCESS',
            s3_key,
            scan_result: status,
            bucket
        }, 'Scan result updated');

        return NextResponse.json({ success: true });
    } catch (error) {
        logger.error({
            event: 'LAMBDA_CALLBACK_ERROR',
            error: error instanceof Error ? error.message : 'Unknown'
        }, 'Lambda callback failed');
        
        return NextResponse.json({ error: "Internal error" }, { status: 500 });
    }
}
