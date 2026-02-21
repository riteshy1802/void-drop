"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, Download } from "lucide-react";
import { useRouter } from "next/navigation";
import LoadingScreenAfterCodeInput from "@/components/loader/LoadingScreenAfterCodeInput";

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

  const mockPayload: Payload = {
    id: "v-882-alpha",
    type: "code",
    name: "shred_logic.py",
    size: "42 KB",
    isSecret: true,
    data: `import os
import hashlib
from pathlib import Path

def shred_payload(path: str, passes: int = 3) -> bool:
    try:
        file_path = Path(path)
        if not file_path.exists():
            raise FileNotFoundError(f"File not found: {path}")

        file_size = file_path.stat().st_size

        with open(file_path, 'ba+') as f:
            for pass_num in range(passes):
                f.seek(0)
                f.write(os.urandom(file_size))
                f.flush()
                os.fsync(f.fileno())

        with open(file_path, 'ba+') as f:
            f.seek(0)
            f.write(b'\\x00' * file_size)
            f.flush()
            os.fsync(f.fileno())

        file_path.unlink()
        return True

    except Exception as e:
        print(f"Error shredding file: {e}")
        return False

def verify_deletion(path: str) -> bool:
    return not Path(path).exists()`,
    expiry: "2026-02-21T18:00:00Z"
  };

  const handleCodeChange = (value: string) => {
    setRetrieveCode(value);
  };

  const handleRetrieve = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!retrieveCode.trim()) return;

    setIsRetrieving(true);

    // Show loader for 1.5 seconds before navigating
    setTimeout(() => {
      router.push(`/receive/${retrieveCode}`);
    }, 1500);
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
            <h2 className="text-2xl sm:text-3xl font-black syne mb-4 text-[#CCFF00]">RETRIEVE PAYLOAD</h2>
            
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
