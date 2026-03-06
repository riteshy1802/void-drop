"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, Download, Shield } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { setSecret } from "@/store/reducer/privacyStore";
// import { toggleSecret } from "@/store/reducer/privacyStore";
// import { Tooltip } from "react-tooltip";

export type Payload = {
  id: string;
  type: "text" | "code" | "pdf" | "file";
  name: string;
  size: number;
  data: string;
  expiry: string;
  isSecret: boolean;
};

export default function ReceivePage() {
  const router = useRouter();
  const [retrieveCode, setRetrieveCode] = useState("");
  const [isRetrieving, setIsRetrieving] = useState(false);

  const handleCodeChange = (value: string) => {
    setRetrieveCode(value);
  };

  // const dispatch = useAppDispatch();
  const isSecret = useAppSelector((state) => state.privacy.isSecret);
  const dispatch = useAppDispatch();

  useEffect(()=>{
    dispatch(setSecret(false));
  },[])

  const handleRetrieve = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!retrieveCode.trim()) return;

    setIsRetrieving(true);

    // Show loader for 1.5 seconds before navigating
    // setTimeout(() => {
    router.push(`/receive/${retrieveCode}`);
    // }, 2000);
  };

  return (
    <motion.main
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: "spring", damping: 20 }}
      className="min-h-[80vh] sm:min-h-screen flex flex-col items-center pt-12 sm:pt-20 px-3 py-4 sm:py-6 lg:p-6 relative overflow-x-hidden"
    >
      {/* Switch to Send Button */}
      <button
        onClick={() => router.push('/')}
        className={`absolute top-4 sm:top-6 left-3 sm:left-6 z-50 px-2 sm:px-3 py-1.5 sm:py-2 border sm:border-2 ${isSecret ? "border-[#FF007A] text-[#FF007A] hover:bg-[#FF007A] hover:text-white" : "border-[#CCFF00] text-[#CCFF00] hover:bg-[#CCFF00] hover:text-black"} cursor-pointer transition-all flex items-center gap-1 sm:gap-2 font-mono text-[10px] sm:text-xs font-bold`}
      >
        <ChevronLeft size={14} className="sm:w-4 sm:h-4" /> SEND
      </button>

      <div className="w-full max-w-2xl z-10 flex items-center justify-center flex-1">
        
        {!isRetrieving && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-black border-2 sm:border-4 border-white p-3 sm:p-4 md:p-6 w-full"
            style={{ boxShadow: '4px 4px 0px #CCFF00' }}
          >
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-black syne text-[#CCFF00]">RETRIEVE PAYLOAD</h2>
            </div>
            
            <form onSubmit={handleRetrieve} className="space-y-3 sm:space-y-4">
              <div>
                <label className="text-[10px] sm:text-xs md:text-sm font-mono font-bold mb-2 block text-white">RETRIEVAL CODE</label>
                <input
                  type="text"
                  placeholder="ENTER CODE (e.g., MFB1MS)"
                  value={retrieveCode}
                  onChange={(e) => handleCodeChange(e.target.value.toUpperCase())}
                  className="w-full bg-zinc-900 border sm:border-2 border-white p-2 sm:p-3 md:p-4 font-mono text-xs sm:text-sm text-white focus:outline-none focus:border-[#CCFF00] transition-colors uppercase"
                />
              </div>

              <button
                type="submit"
                disabled={!retrieveCode.trim()}
                className="w-full bg-[#CCFF00] text-black py-2.5 sm:py-3 md:py-4 font-black text-sm sm:text-base md:text-lg flex items-center justify-center gap-2 hover:bg-white transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <Download size={16} className="sm:w-[18px] sm:h-[18px] md:w-5 md:h-5" /> RETRIEVE
              </button>
            </form>
          </motion.div>
        )}

      </div>
    </motion.main>
  );
}
