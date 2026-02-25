"use client"
import { Payload } from "@/app/receive/[id]/page";
import { Copy, FileText, HardDriveDownload, Terminal, Check } from "lucide-react";
import { useState } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import toast from 'react-hot-toast';
import { useAppSelector } from "@/store/hooks";

export function PayloadViewer({ payload }: { payload: Payload }) {
    const [copied, setCopied] = useState(false);
    const isSecret = useAppSelector((state) => state.privacy.isSecret);
  
    const handleCopy = () => {
      navigator.clipboard.writeText(payload.data);
      setCopied(true);
      toast.success('RAW CODE COPIED TO CLIPBOARD', {
        icon: <Check/>,
        style: {
          boxShadow: isSecret ? '4px 4px 0px #FF007A' : '4px 4px 0px #CCFF00',
        },
      });
      setTimeout(() => setCopied(false), 2000);
    };
  
    return (
      <div className={`brutalist-card !bg-black flex flex-col p-3 lg:p-6 ${isSecret ? '!shadow-[8px_8px_0px_0px_#FF007A]' : '!shadow-[8px_8px_0px_0px_#CCFF00]'}`}>
        <div className="flex items-center justify-between mb-4 border-b-2 border-white/10 pb-4 flex-wrap gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {payload.type === "code" ? <Terminal className="text-lime flex-shrink-0" size={24} /> : <FileText className="text-lime flex-shrink-0" size={24} />}
            <h2 className="syne font-bold text-lg sm:text-2xl uppercase tracking-tight break-all">{payload.name}</h2>
          </div>
          {payload.type === "code" && (
            <button 
              onClick={handleCopy}
              className="bg-white text-black text-xs font-bold px-3 sm:px-4 py-1.5 sm:py-2 hover:bg-lime transition-all flex items-center gap-2 cursor-pointer"
            >
              <Copy size={14} /> {copied ? "COPIED" : "COPY RAW"}
            </button>
          )}
        </div>
  
        <div className="flex-grow overflow-auto">
          {payload.type === "code" ? (
            <div className="rounded-none border-2 border-white/20 overflow-x-auto">
              <SyntaxHighlighter
                language="python"
                style={vscDarkPlus}
                customStyle={{
                  margin: 0,
                  padding: '0.75rem',
                  fontSize: '13px',
                  fontFamily: 'JetBrains Mono',
                  background: '#0a0a0a',
                  lineHeight: '1.6'
                }}
                wrapLongLines={false}
              >
                {payload.data}
              </SyntaxHighlighter>
            </div>
          ) : payload.type === "pdf" ? (
            <iframe 
              src={`${payload.data}#toolbar=0`} 
              className="w-full h-[500px] border-2 border-white/20"
            />
          ) : (
            <div className="py-20 flex flex-col items-center justify-center border-2 border-dashed border-white/20">
              <HardDriveDownload size={80} className="text-lime mb-6 animate-bounce" />
              <button className="bg-white text-black px-10 py-4 font-black syne text-lg hover:bg-lime hover:shadow-[4px_4px_0px_0px_white] transition-all cursor-pointer">
                SAVE PAYLOAD TO DISK
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }
  