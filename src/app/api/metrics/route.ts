import { MetricsService } from "@/services/metrics/service";
import { NextResponse } from "next/server";
import logger from "@/lib/logger";

export async function GET(){
    try{
        const result = await MetricsService.getMetrics();
        
        logger.info({
            event: 'METRICS_FETCHED',
            totalUploads: result?.total_uploads || 0,
            status: 'success'
        }, 'Metrics fetched successfully');
        
        return NextResponse.json({
            type: "success",
            message: "Metrics fetched successfully",
            data: result
        });
    }catch(error){
        logger.error({
            event: 'METRICS_FETCH_FAILED',
            error: error instanceof Error ? error.message : 'Unknown error',
            status: 'error'
        }, 'Failed to fetch metrics');
        return NextResponse.json({ type: "error", message: "Failed to fetch metrics" }, { status: 500 });
    }
}