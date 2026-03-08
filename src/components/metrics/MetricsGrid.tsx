"use client"

import { Brain, HelpCircle, Plus, Zap } from "lucide-react";
import HyperSpeedLoader from "../loader/HyperSeepdLoader";
import { useAppSelector } from "@/store/hooks";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Skeleton } from "@/components/ui/skeleton";

interface FileStats{
    total_uploads: number,
    raw_text_injects: number,
    source_arrays: number,
    image_buffers: number,
    document_payloads: number,
    archived_blobs: number,
    unknown_binary: number,
}

export function MetricsGrid(){
    const isSecret = useAppSelector((state) => state.privacy.isSecret);
    const {data:fileStatistics, isLoading} = useQuery<FileStats>({
        queryKey: ['metrics'],
        queryFn: async()=>{
            const {data:result} = await axios.get('/api/metrics');
            return result.data;
        },
        staleTime: 30000,
        refetchOnWindowFocus: false,
    })

    return (
        <div className={`flex flex-col items-center justify-center ${isSecret ? "bg-[#0A0A0A]" : "bg-[#141414]"}`}>
            <div className="w-full max-w-5xl pt-12 sm:pt-20 mb-6 sm:mb-8 px-3 sm:px-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
                {/* Total Files - Large */}
                <div className={`col-span-2 md:col-span-2 border sm:border-2 p-3 sm:p-6 cursor-pointer transition-all group ${isSecret ? "border-[#FF007A] bg-[#0A0101] hover:bg-[#FF007A]" : "border-[#CCFF00] bg-[#0A0101] hover:bg-[#CCFF00]"}`}>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className={`font-mono text-[10px] sm:text-sm mb-1 transition-all ${isSecret ? "opacity-50 group-hover:text-black group-hover:opacity-100" : "opacity-50 group-hover:text-black group-hover:opacity-100"}`}>TOTAL UPLOADS</p>
                            {isLoading ? <Skeleton className="h-[30px] sm:h-[50px] w-[80px] sm:w-[120px]" /> : <h2 className={`text-3xl sm:text-5xl font-black transition-all ${isSecret ? "text-[#FF007A] group-hover:text-black" : "text-[#CCFF00] group-hover:text-black"}`}>{fileStatistics?.total_uploads}</h2>}
                            <p className={`font-mono text-[9px] sm:text-xs mt-1 sm:mt-2 transition-all ${isSecret ? "opacity-30 group-hover:text-black group-hover:opacity-70" : "opacity-30 group-hover:text-black group-hover:opacity-70"}`}>FILES IN THE VOID</p>
                        </div>
                        <Plus size={32} className="sm:w-[50px] sm:h-[50px] opacity-20 group-hover:opacity-40 transition-all group-hover:text-black" />
                    </div>
                </div>

                {/* Raw Text */}
                <div className="border sm:border-2 border-white bg-[#0A0101] py-3 sm:py-4 md:py-6 px-3 sm:px-4 hover:border-[#CCFF00] hover:bg-[#CCFF00] cursor-pointer transition-all group">
                    <p className="font-mono text-[10px] sm:text-sm font-bold opacity-50 mb-1 sm:mb-2 group-hover:text-black group-hover:opacity-100 transition-all">RAW_TEXT_INJECTS</p>
                    {isLoading ? <Skeleton className="h-[24px] sm:h-[36px] w-[40px] sm:w-[60px]" /> : <h3 className="text-2xl sm:text-3xl font-black group-hover:text-black transition-all">{fileStatistics?.raw_text_injects}</h3>}
                    <p className="font-mono text-[9px] sm:text-xs mt-1 opacity-30 group-hover:text-black group-hover:opacity-70 transition-all">Direct text input</p>
                </div>

                {/* Source Arrays */}
                <div className="border sm:border-2 border-white bg-[#0A0101] py-3 sm:py-4 md:py-6 px-3 sm:px-4 hover:border-[#CCFF00] hover:bg-[#CCFF00] cursor-pointer transition-all group">
                    <p className="font-mono text-[10px] sm:text-sm font-bold opacity-50 mb-1 sm:mb-2 group-hover:text-black group-hover:opacity-100 transition-all">SOURCE_ARRAYS</p>
                    {isLoading ? <Skeleton className="h-[24px] sm:h-[36px] w-[40px] sm:w-[60px]" /> : <h3 className="text-2xl sm:text-3xl font-black group-hover:text-black transition-all">{fileStatistics?.source_arrays}</h3>}
                    <p className="font-mono text-[9px] sm:text-xs mt-1 opacity-30 group-hover:text-black group-hover:opacity-70 transition-all">.py, .js, .tsx, .sh, etc</p>
                </div>

                {/* Image Buffers */}
                <div className="border sm:border-2 border-white bg-[#0A0101] p-3 sm:p-4 hover:border-[#FF007A] hover:bg-[#FF007A] cursor-pointer transition-all group">
                    <p className="font-mono text-[10px] sm:text-sm font-bold opacity-50 mb-1 sm:mb-2 group-hover:text-black group-hover:opacity-100 transition-all">IMAGE_BUFFERS</p>
                    {isLoading ? <Skeleton className="h-[24px] sm:h-[36px] w-[40px] sm:w-[60px]" /> : <h3 className="text-2xl sm:text-3xl font-black group-hover:text-black transition-all">{fileStatistics?.image_buffers}</h3>}
                    <p className="font-mono text-[9px] sm:text-xs mt-1 opacity-30 group-hover:text-black group-hover:opacity-70 transition-all">.png, .jpg, .webp, .gif, etc</p>
                </div>

                {/* Document Payloads */}
                <div className="border sm:border-2 border-white bg-[#0A0101] p-3 sm:p-4 hover:border-[#FF007A] hover:bg-[#FF007A] cursor-pointer transition-all group">
                    <p className="font-mono text-[10px] sm:text-sm font-bold opacity-50 mb-1 sm:mb-2 group-hover:text-black group-hover:opacity-100 transition-all">DOCUMENT_PAYLOADS</p>
                    {isLoading ? <Skeleton className="h-[24px] sm:h-[36px] w-[40px] sm:w-[60px]" /> : <h3 className="text-2xl sm:text-3xl font-black group-hover:text-black transition-all">{fileStatistics?.document_payloads}</h3>}
                    <p className="font-mono text-[9px] sm:text-xs mt-1 opacity-30 group-hover:text-black group-hover:opacity-70 transition-all">.pdf files</p>
                </div>

                {/* Archived Blobs */}
                <div className="border sm:border-2 border-white bg-[#0A0101] p-3 sm:p-4 hover:border-[#CCFF00] hover:bg-[#CCFF00] cursor-pointer transition-all group">
                    <p className="font-mono text-[10px] sm:text-sm font-bold opacity-50 mb-1 sm:mb-2 group-hover:text-black group-hover:opacity-100 transition-all">ARCHIVED_BLOBS</p>
                    {isLoading ? <Skeleton className="h-[24px] sm:h-[36px] w-[40px] sm:w-[60px]" /> : <h3 className="text-2xl sm:text-3xl font-black group-hover:text-black transition-all">{fileStatistics?.archived_blobs}</h3>}
                    <p className="font-mono text-[9px] sm:text-xs mt-1 opacity-30 group-hover:text-black group-hover:opacity-70 transition-all">.zip, .rar, .tar.gz</p>
                </div>

                {/* Unknown Binary */}
                <div className="border sm:border-2 border-white bg-[#0A0101] p-3 sm:p-4 hover:border-[#FF007A] hover:bg-[#FF007A] cursor-pointer transition-all group">
                    <p className="font-mono text-[10px] sm:text-sm font-bold opacity-50 mb-1 sm:mb-2 group-hover:text-black group-hover:opacity-100 transition-all">UNKNOWN_BINARY</p>
                    {isLoading ? <Skeleton className="h-[24px] sm:h-[36px] w-[40px] sm:w-[60px]" /> : <h3 className="text-2xl sm:text-3xl font-black group-hover:text-black transition-all">{fileStatistics?.unknown_binary}</h3>}
                    <p className="font-mono text-[9px] sm:text-xs mt-1 opacity-30 group-hover:text-black group-hover:opacity-70 transition-all">Unclassified data</p>
                </div>
                </div>
            </div>
            <div className="w-full max-w-5xl flex flex-col items-center justify-center mt-2 sm:mt-3 mb-3 sm:mb-4">
                <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
                    <div className="pr-0 sm:pr-8">
                        <HyperSpeedLoader/>
                    </div>
                    <h1 className="text-3xl sm:text-4xl md:text-6xl font-black tracking-tighter leading-none">
                        VOID<span className={isSecret ? "text-[#FF007A]" : "text-[#CCFF00]"}>-DROP</span>
                    </h1>
                </div>
                {/* Made with Brain */}
                <div className="flex items-center justify-center gap-2 mt-4 sm:mt-6 pb-2 sm:pb-3 opacity-50">
                    <p className="font-mono text-xs sm:text-md">MADE WITH</p>
                    <Brain size={16} className={`sm:w-5 sm:h-5 ${isSecret ? "text-[#FF007A]" : "text-[#CCFF00]"}`} />
                    <p className="font-mono text-xs sm:text-md">& VOID</p>
                    <Zap size={16} className={`sm:w-5 sm:h-5 ${isSecret ? "text-[#FF007A]" : "text-[#CCFF00]"}`} />
                </div>
                
                {/* FAQ Link */}
                <a href="/faq" className={`mt-3 sm:mt-4 px-4 py-2 border-2 font-mono text-[10px] sm:text-[12px] font-bold transition-all flex items-center gap-2 hover:scale-105 ${isSecret ? "border-[#FF007A] text-[#FF007A] hover:bg-[#FF007A] hover:text-white" : "border-[#CCFF00] text-[#CCFF00] hover:bg-[#CCFF00] hover:text-black"}`}>
                    <HelpCircle size={16} className="sm:w-4 sm:h-4" />
                    FAQ
                </a>
                
                {/* Disclaimer */}
                <div className="mt-4 sm:mt-6 pb-6 sm:pb-8 px-4">
                    <p className="font-mono text-[9px] sm:text-[10px] text-center opacity-40 max-w-2xl mx-auto leading-relaxed">
                        We do not scan or access your data. Password-protected files are encrypted. All files auto-delete after expiration. Verify sources before downloading.
                    </p>
                </div>
            </div>
        </div>
    )
}
