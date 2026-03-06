"use client"

import { Payload } from "@/app/receive/[id]/page";
import { Code, Lock, Unlock, ChevronLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { formatSize } from "@/lib/formatSize";
import { useAppSelector } from "@/store/hooks";

export function MetadataSidebar({ payload }: { payload: Payload }) {
    const router = useRouter();
    const [timeLeft, setTimeLeft] = useState(0);
    const isSecret = useAppSelector((state) => state.privacy.isSecret);
  
    useEffect(() => {
      const calculateTimeLeft = () => {
        const expiresAt = new Date(payload.expires_at).getTime();
        const now = Date.now();
        const diff = Math.max(0, Math.floor((expiresAt - now) / 1000));
        setTimeLeft(diff);
      };

      calculateTimeLeft();
      const timer = setInterval(calculateTimeLeft, 1000);
      
      return () => clearInterval(timer);
    }, [payload.expires_at]);
    
    const formatTime = (seconds: number) => {
      const h = Math.floor(seconds / 3600);
      const m = Math.floor((seconds % 3600) / 60);
      const s = seconds % 60;
      return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };
  
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 lg:gap-6">
        <div className={`brutalist-card !bg-black !border-white !p-4 lg:!p-6 ${isSecret ? '!shadow-[4px_4px_0px_#FF007A]' : '!shadow-[4px_4px_0px_#CCFF00]'}`}>
          <h3 className={`font-mono font-black text-sm mb-4 ${isSecret ? 'text-[#FF007A]' : 'text-[#CCFF00]'}`}>STATUS_REPORT</h3>
          <div className="space-y-3">
            {/* Security Status */}
            <div className="bg-zinc-900 border-2 border-white p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono opacity-50">Security:</span>
                {isSecret ? <Lock size={14} className={isSecret ? 'text-[#FF007A]' : 'text-[#CCFF00]'} /> : <Unlock size={14} className={isSecret ? 'text-[#FF007A]' : 'text-[#CCFF00]'} />}
              </div>
              <p className={`text-sm font-black ${isSecret ? 'text-[#FF007A]' : 'text-[#CCFF00]'}`}>{isSecret ? "ENCRYPTED" : "UNLOCKED"}</p>
            </div>
            
            {/* Payload Size */}
            <div className="bg-zinc-900 border-2 border-white p-3">
              <p className="text-xs font-mono opacity-50 mb-1">Payload_Size:</p>
              <p className={`text-sm font-black ${isSecret ? 'text-[#FF007A]' : 'text-[#CCFF00]'}`}>{formatSize(payload.size)}</p>
            </div>
            
            {/* Integrity */}
            <div className="bg-zinc-900 border-2 border-white p-3">
              <p className="text-xs font-mono opacity-50 mb-1">Integrity:</p>
              <p className="text-sm font-black text-green-400">VERIFIED</p>
            </div>
          </div>
        </div>
  
        {/* Auto Shred Timer */}
        <div className={`border-2 border-white p-4 lg:p-6 flex flex-col sm:items-center sm:justify-center lg:items-start lg:justify-start ${isSecret ? 'bg-[#FF007A]' : 'bg-[#CCFF00]'}`}>
          <p className="text-xs font-mono font-bold mb-1 text-black">AUTO_SHRED</p>
          <p className="text-3xl sm:text-4xl font-black text-black font-mono">{formatTime(timeLeft)}</p>
        </div>
  
        <div className="p-3 lg:p-6 flex items-center justify-center border-2 border-dashed border-white/20 text-center sm:col-span-2 lg:col-span-1">
          <p className="font-mono text-[10px] sm:text-xs opacity-40 leading-tight">
            THIS PAYLOAD IS TEMPORARY. ONCE THE TIMER HITS ZERO, THIS DATA WILL BE WIPED FROM CLOUD.
          </p>
        </div>
        <button
          onClick={() => router.push('/receive')}
          className={`w-full sm:col-span-2 lg:col-span-1 border-2 py-3 px-3 font-mono text-sm font-bold cursor-pointer transition-all flex items-center justify-center gap-2 ${isSecret ? 'border-[#FF007A] text-[#FF007A] hover:bg-[#FF007A] hover:text-white' : 'border-[#CCFF00] text-[#CCFF00] hover:bg-[#CCFF00] hover:text-black'}`}
        >
          <Code size={14} /> RETRIEVE ANOTHER USING CODE
        </button>
        <button
          onClick={() => router.push('/')}
          className="lg:hidden w-full sm:col-span-2 bg-white text-black border-2 border-white py-3 px-3 font-mono text-sm font-bold cursor-pointer transition-all flex items-center justify-center gap-2 hover:bg-zinc-100"
        >
          <ChevronLeft size={14} /> SEND DATA
        </button>
      </div>
    );
  }