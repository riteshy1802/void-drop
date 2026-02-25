"use client";

import { Download, FileIcon } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';

interface DefaultCardProps {
  src: string;
  filename: string;
}

export const DefaultCard = ({ src, filename }: DefaultCardProps) => {
  const isSecret = useAppSelector((state) => state.privacy.isSecret);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = src;
    link.download = filename;
    link.click();
  };

  return (
    <div 
      className={`w-full bg-black border-4 p-8 transition-all ${
        isSecret 
          ? 'border-[#FF007A]' 
          : 'border-white'
      }`}
      style={{ boxShadow: isSecret ? '8px 8px 0px #FF007A' : '8px 8px 0px #CCFF00' }}
    >
      <div className="flex flex-col items-center justify-center gap-6">
        <div className={`p-6 border-4 ${
          isSecret ? 'border-[#FF007A]' : 'border-[#CCFF00]'
        }`}>
          <FileIcon className={`w-16 h-16 ${
            isSecret ? 'text-[#FF007A]' : 'text-[#CCFF00]'
          }`} />
        </div>
        
        <div className="text-center space-y-2">
          <h3 className="text-xl font-black font-mono text-white uppercase">{filename}</h3>
          <p className="text-sm font-mono text-zinc-400">READY TO DOWNLOAD</p>
        </div>

        <button
          onClick={handleDownload}
          className={`flex items-center gap-2 px-6 py-4 font-black text-lg transition-all cursor-pointer ${
            isSecret
              ? 'bg-[#FF007A] text-white hover:bg-white hover:text-[#FF007A]'
              : 'bg-[#CCFF00] text-black hover:bg-white'
          }`}
        >
          <Download className="w-5 h-5" />
          DOWNLOAD
        </button>
      </div>
    </div>
  );
};
