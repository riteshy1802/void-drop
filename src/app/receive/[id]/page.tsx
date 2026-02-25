"use client";

import React, { useState, useEffect, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MetadataSidebar } from "@/components/receive/MetaSidebar";
import { PayloadViewer } from "@/components/receive/PayloadViewer";
import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Loading } from "@/components/loader/Loading";
import LoadingScreenAfterCodeInput from "@/components/loader/LoadingScreenAfterCodeInput";
import { Toaster } from 'react-hot-toast';
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setSecret } from "@/store/reducer/privacyStore";

export type Payload = {
  id: string;
  type: "text" | "code" | "pdf" | "file";
  name: string;
  size: string;
  data: string;
  expiry: string;
  isSecret: boolean;
};

export default function DirectLinkPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [password, setPassword] = useState("");
  const [isVerifying, setIsVerifying] = useState(true);
  const [isExtracting, setIsExtracting] = useState(false);
  const [payload, setPayload] = useState<Payload | null>(null);
  const [passwordError, setPasswordError] = useState("");
  const [extractionStartTime, setExtractionStartTime] = useState(Date.now());
  const accentColor = payload?.isSecret ? "#FF007A" : "#CCFF00";
  const isSecret = useAppSelector((state) => state.privacy.isSecret);


  const {mutate:checkStep} = useMutation({
    mutationKey:['verify-upload', unwrappedParams.id],
    mutationFn:async()=>{
        const {data} = await axios.post(`/api/verify/${unwrappedParams.id}`)
        return data;
    },
    onSuccess: (data) => {
      setIsVerifying(false);
      if (data.isProtected) {
        dispatch(setSecret(true));
        setShowPasswordModal(true);
      } else {
        setPayload(mockPayload);
      }
    }
  });
  
  const CORRECT_PASSWORD = "admin";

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
    return not Path(path).exists()
   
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
    return not Path(path).exists()
import os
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
            f.write(b'\x00' * file_size)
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

  useEffect(() => {
    dispatch(setSecret(false));
    setIsVerifying(true);
    setTimeout(() => {
      checkStep();
    }, 1500);
  }, [unwrappedParams.id]);

  useEffect(() => {
    if (showPasswordModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showPasswordModal]);

  const handleDecrypt = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!password.trim()) return;

    setPasswordError("");
    setIsExtracting(true);
    setExtractionStartTime(Date.now());
    setShowPasswordModal(false);

    setTimeout(() => {
      if (password !== CORRECT_PASSWORD) {
        setPasswordError("INCORRECT PASSWORD");
        setPassword("");
        setIsExtracting(false);
        setShowPasswordModal(true);
      } else {
        setPayload(mockPayload);
        setIsExtracting(false);
      }
    }, 3000);
  };

  return (
    <motion.main
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: "spring", damping: 20 }}
      className="min-h-screen flex flex-col items-center pt-20 px-2 py-6 lg:p-6 relative overflow-x-hidden"
      style={{
        backgroundColor: payload?.isSecret ? "#0a0005" : "var(--background)",
        transition: "background-color 0.5s ease"
      }}
    >
      {/* Scanline overlay */}
      {payload?.isSecret && (
        <div className="pointer-events-none fixed inset-0 z-50 
          bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] 
          bg-[length:100%_2px,3px_100%] animate-pulse" />
      )}

      {/* Switch to Send Button */}
      <button
        onClick={() => router.push('/')}
        className={`absolute top-6 left-6 z-50 px-3 py-2 border-2 ${isSecret ? "border-[#FF007A] text-[#FF007A] hover:bg-[#FF007A] hover:text-white" : "border-[#CCFF00] text-[#CCFF00] hover:bg-[#CCFF00] hover:text-black"} cursor-pointer transition-all flex items-center gap-2 font-mono text-xs font-bold`}
      >
        <ChevronLeft size={16} /> SEND
      </button>

      {/* Password Modal */}
      <AnimatePresence>
        {showPasswordModal && !isExtracting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#0a0005] border-4 border-white p-6 sm:p-8 w-full relative"
              style={{ boxShadow: '12px 12px 0px #FF007A', maxWidth: '600px' }}
            >
              <h2 className="text-3xl sm:text-4xl font-black syne mb-3 text-white">PASSWORD PROTECTED</h2>
              <p className="font-mono text-xs text-[#FF007A] mb-8 tracking-widest">IDENTIFICATION REQUIRED</p>

              {passwordError && (
                <div className="mb-4 p-3 border-2 border-[#FF007A] bg-[#FF007A]/10">
                  <p className="font-mono text-sm text-[#FF007A] font-bold">{passwordError}</p>
                </div>
              )}

              <form onSubmit={handleDecrypt} className="space-y-6">
                <input
                  type="password"
                  placeholder="ENTER DECRYPTION KEY"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-zinc-900 border-2 border-white p-4 font-mono text-sm text-white focus:outline-none focus:border-[#FF007A] transition-colors"
                  autoFocus
                />
                <div className="flex gap-3 mt-auto">
                  <button
                    type="button"
                    onClick={() => router.push('/receive')}
                    className="flex-1 bg-zinc-900 border-2 border-white text-white py-4 font-black syne text-lg hover:bg-white hover:text-black transition-all cursor-pointer"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    disabled={!password.trim()}
                    className="flex-1 bg-white text-black py-4 font-black syne text-lg hover:bg-[#FF007A] hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    DECRYPT
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Verification Loading State - using <Loading/> */}
      <AnimatePresence>
        {isVerifying && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center"
          >
            <Loading text={"VERIFYING ACCESS..."}/>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Extraction Loading State - using LoadingScreenAfterCodeInput */}
      <AnimatePresence>
        {isExtracting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center"
          >
            <LoadingScreenAfterCodeInput 
              startTime={extractionStartTime}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full max-w-[95%] lg:max-w-[80%] z-10">
        {/* Payload Display */}
        <AnimatePresence>
          {payload && !isExtracting && !showPasswordModal && !isVerifying && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col lg:flex-row gap-6 items-start"
            >
              {/* LEFT SIDE */}
              <div className="w-full lg:flex-1 min-w-0">
                <PayloadViewer payload={payload} />
              </div>

              {/* RIGHT SIDE (STICKY) */}
              <div className="w-full lg:w-[400px] sticky top-5 flex-shrink-0 self-start">
                <MetadataSidebar payload={payload} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
      
      <Toaster
        position="bottom-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#000',
            color: '#fff',
            border: '3px solid #fff',
            borderRadius: '0',
            padding: '16px 24px',
            fontFamily: 'JetBrains Mono, monospace',
            fontWeight: 'bold',
            boxShadow: `4px 4px 0px ${accentColor}`,
          },
        }}
      />
    </motion.main>
  );
}