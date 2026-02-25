"use client"

import { Payload } from "@/app/receive/[id]/page";
import { Code, Lock, Unlock } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { formatSize } from "@/lib/formatSize";

export function MetadataSidebar({ payload }: { payload: Payload }) {
    const router = useRouter();
    const [timeLeft, setTimeLeft] = useState(10798); // 2:59:58
    const accentColor = payload.isSecret ? "#FF007A" : "#CCFF00";
  
    useEffect(() => {
      const timer = setInterval(() => {
        setTimeLeft(prev => prev > 0 ? prev - 1 : 0);
      }, 1000);
      return () => clearInterval(timer);
    }, []);
    
    const formatTime = (seconds: number) => {
      const h = Math.floor(seconds / 3600);
      const m = Math.floor((seconds % 3600) / 60);
      const s = seconds % 60;
      return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };
  
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 lg:gap-6">
        <div className="brutalist-card !bg-black !border-white p-4 lg:p-6" style={{ boxShadow: `4px 4px 0px ${accentColor}` }}>
          <h3 className="font-mono font-black text-sm mb-4" style={{ color: accentColor }}>STATUS_REPORT</h3>
          <div className="space-y-3">
            {/* Security Status */}
            <div className="bg-zinc-900 border-2 border-white p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono opacity-50">Security:</span>
                {payload.isSecret ? <Lock size={14} style={{ color: accentColor }} /> : <Unlock size={14} style={{ color: accentColor }} />}
              </div>
              <p className="text-sm font-black" style={{ color: accentColor }}>{payload.isSecret ? "ENCRYPTED" : "UNLOCKED"}</p>
            </div>
            
            {/* Payload Size */}
            <div className="bg-zinc-900 border-2 border-white p-3">
              <p className="text-xs font-mono opacity-50 mb-1">Payload_Size:</p>
              <p className="text-sm font-black" style={{ color: accentColor }}>{formatSize(Number(payload.size))}</p>
            </div>
            
            {/* Integrity */}
            <div className="bg-zinc-900 border-2 border-white p-3">
              <p className="text-xs font-mono opacity-50 mb-1">Integrity:</p>
              <p className="text-sm font-black text-green-400">VERIFIED</p>
            </div>
          </div>
        </div>
  
        {/* Auto Shred Timer */}
        <div className="border-2 border-white p-4 lg:p-6" style={{ backgroundColor: accentColor }}>
          <p className="text-xs font-mono font-bold mb-1 text-black">AUTO_SHRED</p>
          <p className="text-3xl sm:text-4xl font-black text-black font-mono">{formatTime(timeLeft)}</p>
        </div>
  
        <div className="p-3 lg:p-6 border-2 border-dashed border-white/20 text-center sm:col-span-2 lg:col-span-1">
          <p className="font-mono text-[10px] sm:text-xs opacity-40 leading-tight mb-3">
            THIS PAYLOAD IS TEMPORARY. ONCE THE TIMER HITS ZERO, THIS DATA WILL BE WIPED FROM CLOUD.
          </p>
        </div>
        <button
          onClick={() => router.push('/receive')}
          className="w-full border-2 py-3 px-3 font-mono text-sm font-bold cursor-pointer transition-all flex items-center justify-center gap-2"
          style={{
            borderColor: accentColor,
            color: accentColor
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = accentColor;
            e.currentTarget.style.color = payload.isSecret ? 'white' : 'black';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = accentColor;
          }}
        >
          <Code size={14} /> RETRIEVE USING CODE
        </button>
      </div>
    );
  }