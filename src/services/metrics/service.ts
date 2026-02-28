// This contains all the business logic for the metrics.
// Contains all the Database operations NO CONTROLLERS! 


import prisma from "@/lib/prisma";
import { UploadType } from "../../../generated/prisma/enums";
import logger from "@/lib/logger";

export const MetricsService = {
    /**
        * Fetches the latest global stats for the VOID-DROP footer
    */
    async getMetrics(){
        try {
            const stats = await prisma.systemTelemetry.findUnique({
                where: {id: 1}
            });
            
            if(!stats) {
                logger.warn({
                    event: 'METRICS_NOT_FOUND',
                    status: 'not_found'
                }, 'System telemetry not found');
                return null;
            }
            
            return {
                total_uploads: stats.total_uploads,
                raw_text_injects: stats.raw_text_count,
                source_arrays: stats.code_count + stats.markdown_count + stats.config_file_count,
                image_buffers: stats.image_raster_count + stats.image_vector_count,
                document_payloads: stats.pdf_count + stats.text_file_count,
                archived_blobs: stats.archive_count + stats.sql_count + stats.executable_count,
                unknown_binary:stats.unknown_count,
            };
        } catch (error) {
            logger.error({
                event: 'METRICS_FETCH_ERROR',
                error: error instanceof Error ? error.message : 'Unknown error',
                status: 'error'
            }, 'Failed to fetch metrics from database');
            throw error;
        }
    },
    /**
        * Updates the global stats for the VOID-DROP footer
        * When a document is added.
    */
    async updateMetrics(fileType: UploadType | string, tx?: any){
        try {
            const db = tx || prisma;
            const typeToColumn: Record<UploadType, string> = {
                [UploadType.RAW_TEXT]: "raw_text_count",
                [UploadType.TEXT_FILE]: "text_file_count",
                [UploadType.SOURCE_CODE]: "code_count",
                [UploadType.MARKDOWN]: "markdown_count",
                [UploadType.DATA_STRUCTURE]: "data_struct_count",
                [UploadType.CONFIG_FILE]: "config_file_count",
                [UploadType.IMAGE_RASTER]: "image_raster_count",
                [UploadType.IMAGE_VECTOR]: "image_vector_count",
                [UploadType.PDF_DOCUMENT]: "pdf_count",
                [UploadType.AUDIO_PAYLOAD]: "audio_count",
                [UploadType.VIDEO_CLIP]: "video_count",
                [UploadType.ARCHIVED_BLOB]: "archive_count",
                [UploadType.EXECUTABLE]: "executable_count",
                [UploadType.DATABASE_SQL]: "sql_count",
                [UploadType.UNKNOWN_BINARY]: "unknown_count",
            };

            const columnName = typeToColumn[fileType as UploadType] || "unknown_count";
            
            const result = await db.systemTelemetry.update({
                where:{id:1},
                data:{
                    total_uploads:{
                        increment: 1
                    },
                    [columnName]:{
                        increment: 1
                    }
                }
            });
            
            logger.info({
                event: 'METRICS_UPDATED',
                fileType,
                columnName,
                totalUploads: result.total_uploads,
                status: 'success'
            }, 'Metrics updated successfully');
            
            return result;
        } catch (error) {
            logger.error({
                event: 'METRICS_UPDATE_FAILED',
                fileType,
                error: error instanceof Error ? error.message : 'Unknown error',
                status: 'error'
            }, 'Failed to update metrics');
            throw error;
        }
    },

    /**
        * Updates the global stats for telemetry
        * When a document is shredded.
    */
    async shredDocumentMetricsUpdate(tx?:any){
        try {
            const result = await prisma.systemTelemetry.update({
                where:{id:1},
                data:{
                    total_shreds:{
                        increment: 1
                    }
                }
            });
            
            logger.info({
                event: 'SHRED_METRICS_UPDATED',
                totalShreds: result.total_shreds,
                status: 'success'
            }, 'Shred metrics updated');
            
            return result;
        } catch (error) {
            logger.error({
                event: 'SHRED_METRICS_UPDATE_FAILED',
                error: error instanceof Error ? error.message : 'Unknown error',
                status: 'error'
            }, 'Failed to update shred metrics');
            throw error;
        }
    },

    /**
     * Used to check if the stats exists in the db, if not create. [Will be in DB mostly but still for safer side]
     * @param tx 
     * @returns 
     */
    async ensureStatsExist(tx?: any) {
        const db = tx || prisma;
        return await db.systemTelemetry.upsert({
            where: { id: 1 },
            update: {},
            create: { id: 1, total_uploads: 0 }
        });
    }
}