import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { s3Service } from "@/aws/s3";
import logger from "@/lib/logger";

export async function GET(req:Request){
    const { searchParams } = new URL(req.url);
    
    if(searchParams.get("key")!==process.env.CRON_SECRET){
        logger.warn({
            event: 'CRON_UNAUTHORIZED_ACCESS',
            status: 'unauthorized'
        }, 'Unauthorized cron job access attempt');
        return new Response('Unauthorized', { status: 401 });
    }
    
    try {
        const expired = await prisma.upload.findMany({
            where: { expires_at: { lt: new Date() } },
            select: { id: true, s3_key: true },
            take: 100
        });

        if (expired.length === 0) {
            logger.info({
                event: 'CRON_SHRED_NO_FILES',
                deletedCount: 0,
                status: 'success'
            }, 'No expired files to shred');
            return NextResponse.json({ deleted: 0 });
        }

        const keysToDelete = expired.map(file => file.s3_key);

        await s3Service.deleteFiles(keysToDelete);

        await prisma.upload.deleteMany({
            where: { id: { in: expired.map(f => f.id) } }
        });

        logger.info({
            event: 'CRON_SHRED_SUCCESS',
            deletedCount: expired.length,
            s3Keys: keysToDelete.length,
            status: 'success'
        }, `Successfully shredded ${expired.length} expired files`);
        
        return NextResponse.json({ deleted: expired.length });
    } catch (error) {
        logger.error({
            event: 'CRON_SHRED_FAILED',
            error: error instanceof Error ? error.message : 'Unknown error',
            status: 'error'
        }, 'Cron job cleanup failed');
        return NextResponse.json({ message: 'Cleanup failed' }, { status: 500 });
    }
}