import { MetricsService } from "@/services/metrics/service";
import { NextResponse } from "next/server";

export async function GET(){
    try{
        const result = await MetricsService.getMetrics();
        return NextResponse.json({
            type: "success",
            message: "Metrics fetched successfully",
            data: result
        });
    }catch(error){
        console.log("Some error occured while fetching the metrics", error);
    }
}