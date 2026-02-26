import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { s3Service } from "@/aws/s3";

export async function GET(req:Request){
    const { searchParams } = new URL(req.url);
    if(searchParams.get("key")!==process.env.CRON_SECRET){
        return new Response('Unauthorized', { status: 401 });
    }
    try {
        const expired = await prisma.upload.findMany({
            where: { expires_at: { lt: new Date() } },
            select: { id: true, s3_key: true },
            take: 100
        });

        if (expired.length === 0) return NextResponse.json({ deleted: 0 });

        const keysToDelete = expired.map(file => file.s3_key);

        await s3Service.deleteFiles(keysToDelete);

        await prisma.upload.deleteMany({
            where: { id: { in: expired.map(f => f.id) } }
        });

        console.log("Successfully Shredded ", expired.length, " files");
        return NextResponse.json({ deleted: expired.length });
    } catch (error) {
        console.log("Error in CRON JOB : ", error);
        return NextResponse.json({ message: 'Cleanup failed' }, { status: 500 });
    }
}