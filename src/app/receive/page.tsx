"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, Download, Shield } from "lucide-react";
import { useRouter } from "next/navigation";
import LoadingScreenAfterCodeInput from "@/components/loader/LoadingScreenAfterCodeInput";
// import { useAppDispatch, useAppSelector } from "@/store/hooks";
// import { toggleSecret } from "@/store/reducer/privacyStore";
// import { Tooltip } from "react-tooltip";

export type Payload = {
  id: string;
  type: "text" | "code" | "pdf" | "file";
  name: string;
  size: string;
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
  // const isSecret = useAppSelector((state) => state.privacy.isSecret);


  const handleRetrieve = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!retrieveCode.trim()) return;

    setIsRetrieving(true);

    // Show loader for 1.5 seconds before navigating
    setTimeout(() => {
      router.push(`/receive/${retrieveCode}`);
    }, 2000);
  };

  return (
    <motion.main
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: "spring", damping: 20 }}
      className="min-h-screen flex flex-col items-center pt-20 px-2 py-6 lg:p-6 relative overflow-x-hidden"
    >
      {/* Switch to Send Button */}
      <button
        onClick={() => router.push('/')}
        className="absolute top-6 left-6 z-50 px-3 py-2 border-2 border-[#CCFF00] text-[#CCFF00] hover:bg-[#CCFF00] hover:text-black cursor-pointer transition-all flex items-center gap-2 font-mono text-xs font-bold"
      >
        <ChevronLeft size={16} /> SEND
      </button>

      <div className="w-full max-w-2xl z-10 flex items-center justify-center" style={{ minHeight: 'calc(100vh - 200px)' }}>
        
        {!isRetrieving ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-black border-4 border-white p-4 sm:p-6 w-full"
            style={{ boxShadow: '8px 8px 0px #CCFF00' }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl sm:text-3xl font-black syne text-[#CCFF00]">RETRIEVE PAYLOAD</h2>
              {/* <button
                data-tooltip-id="receive-tooltip-privacy-handler" 
                data-tooltip-content={!isSecret ? "Privacy mode" : "Public Mode"}
                data-tooltip-place="top"
                onClick={() => dispatch(toggleSecret())}
                className={`p-2 border-2 cursor-pointer transition-all ${isSecret ? "border-[#FF007A] text-[#FF007A] shadow-[2px_2px_0px_#FF007A]" : "border-white opacity-50"}`}
              >
                  <Shield size={20} />
              </button>
              <Tooltip id="receive-tooltip-privacy-handler" /> */}

            </div>
            
            <form onSubmit={handleRetrieve} className="space-y-4">
              <div>
                <label className="text-xs sm:text-sm font-mono font-bold mb-2 block text-white">RETRIEVAL CODE</label>
                <input
                  type="text"
                  placeholder="ENTER CODE (e.g., V-8829-ALPHA)"
                  value={retrieveCode}
                  onChange={(e) => handleCodeChange(e.target.value.toUpperCase())}
                  className="w-full bg-zinc-900 border-2 border-white p-3 sm:p-4 font-mono text-sm text-white focus:outline-none focus:border-[#CCFF00] transition-colors uppercase"
                />
              </div>

              <button
                type="submit"
                disabled={!retrieveCode.trim()}
                className="w-full bg-[#CCFF00] text-black py-3 sm:py-4 font-black text-lg flex items-center justify-center gap-2 hover:bg-white transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <Download size={20} /> RETRIEVE
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center"
          >
            <LoadingScreenAfterCodeInput/>
            {/* <p className="mt-6 text-[#CCFF00] font-mono text-sm">FETCHING PAYLOAD...</p> */}
          </motion.div>
        )}

      </div>
    </motion.main>
  );
}
