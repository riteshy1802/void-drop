"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Zap, FileUp, Type, Eye, EyeOff, ChevronRight, Brain, Plus } from "lucide-react";
import TabButton from "@/components/reusable/TabButton";
import SuccessState from "@/components/success/SuccessState";
import { Tooltip } from 'react-tooltip';
import HyperSpeedLoader from "@/components/loader/HyperSeepdLoader";
import { Toaster } from 'react-hot-toast';
import { useRouter } from "next/navigation";
import Character from "@/components/loader/Character";

export default function VoidDrop() {
  const router = useRouter();
  const [mode, setMode] = useState<"text" | "file">("text");
  const [isSecret, setIsSecret] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [content, setContent] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const MAX_CHARS = 5000;
  const loadingRef = useRef<HTMLDivElement>(null);
  
  // File statistics tracking
  const [fileStats, setFileStats] = useState({
    rawText: 12,
    sourceArrays: 8,
    imageBuffers: 15,
    documentPayloads: 5,
    archivedBlobs: 3,
    unknownBinary: 2
  });
  
  const totalFiles = Object.values(fileStats).reduce((a, b) => a + b, 0);

  useEffect(() => {
    if (isUploading && loadingRef.current) {
      // Blur any active input to close keyboard
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      // Scroll to loading section
      setTimeout(() => {
        loadingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    }
  }, [isUploading]);

  const handleSend = () => {
    if ((content || mode === "file") && (!isSecret || password.trim())) {
      setIsSubmitted(false);
      setIsUploading(true);
      setTimeout(() => {
        setIsUploading(false);
        setIsSubmitted(true);
      }, 3000);
    }
  };

  return (
    <motion.main 
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '-100%' }}
      transition={{ type: "spring", damping: 20 }}
      className={`min-h-screen flex flex-col items-center pt-20 p-4 transition-colors overflow-x-hidden ${isSecret ? "bg-[#0a0005]" : ""}`}
    >
      {/* Scanline Overlay for Secret Mode */}
      {isSecret && (
        <div className="pointer-events-none fixed inset-0 z-50 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] animate-pulse" />
      )}

      <div className="w-full max-w-5xl z-10 px-4">
        <header className="mb-8 flex justify-between items-end flex-wrap gap-4">
          <div>
            <div className="flex relative">
              <h1 className="text-4xl sm:text-6xl font-black tracking-tighter leading-none">
                VOID<span className={isSecret ? "text-[#FF007A]" : "text-[#CCFF00]"}>-DROP</span>
              </h1>
              <div className="absolute">
                <Character/>
              </div>
            </div>
            <p className="font-mono text-[10px] sm:text-xs mt-2 uppercase tracking-widest opacity-70">
              {isSecret ? "PROTOCOL: CLASSIFIED" : "Secure Temporary Payload Delivery"}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              data-tooltip-id="my-tooltip" 
              data-tooltip-content={!isSecret ? "Privacy mode" : "Public Mode"}
              data-tooltip-place="top"
              onClick={() => setIsSecret(!isSecret)}
              className={`p-2 border-2 cursor-pointer transition-all ${isSecret ? "border-[#FF007A] text-[#FF007A] shadow-[2px_2px_0px_#FF007A]" : "border-white opacity-50"}`}
            >
              <Shield size={20} />
            </button>
            <button
              onClick={() => router.push('/receive')}
              className={`px-3 py-2 border-2 cursor-pointer transition-all flex items-center gap-2 font-mono text-xs font-bold ${isSecret ? "border-[#FF007A] hover:bg-[#FF007A]" : "border-[#CCFF00] hover:bg-[#CCFF00] hover:text-black"}`}
            >
              RETRIEVE <ChevronRight size={16} />
            </button>
            <Tooltip id="my-tooltip" />
          </div>
        </header>

        <motion.div
          className={`brutalist-card transition-colors duration-300 ${isSecret ? "border-[#FF007A] shadow-[#FF007A]" : "border-white shadow-[#CCFF00]"} p-4 sm:p-6`}
        >
              {/* Tabs */}
              <div className="flex gap-0 mb-6 flex-wrap">
                <TabButton
                  active={mode === "text"}
                  onClick={() => setMode("text")}
                  icon={<Type size={18} />}
                  label="RAW TEXT"
                  isSecret={isSecret}
                />
                <TabButton
                  active={mode === "file"}
                  onClick={() => setMode("file")}
                  icon={<FileUp size={18} />}
                  label="FILE PAYLOAD"
                  isSecret={isSecret}
                />
              </div>

              {/* Input Area */}
              <div className="relative group">
                {mode === "text" ? (
                  <div className="relative">
                    <textarea
                      value={content}
                      onChange={(e) => {
                        if (e.target.value.length <= MAX_CHARS) {
                          setContent(e.target.value);
                        }
                      }}
                      placeholder="ENTER DATA TO BE VOIDED..."
                      className={`w-full min-h-[16rem] max-h-[70vh] bg-zinc-900 border-2 border-white p-3 sm:p-4 font-mono text-xs sm:text-sm focus:outline-none ${!isSecret ? "focus:border-[#CCFF00]" : "focus:border-[#FF007A]"} transition-colors resize-none overflow-y-auto`}
                      style={{ height: 'auto' }}
                      onInput={(e) => {
                        const target = e.target as HTMLTextAreaElement;
                        target.style.height = 'auto';
                        target.style.height = Math.min(target.scrollHeight, window.innerHeight * 0.7) + 'px';
                      }}
                    />
                    <div className="absolute bottom-2 right-2 text-xs font-mono opacity-30">
                      {content.length}/{MAX_CHARS}
                    </div>
                  </div>
                ) : (
                  <div className={`w-full h-64 bg-zinc-900 border-2 border-dashed border-white flex flex-col items-center justify-center ${!isSecret ? "group-hover:border-[#CCFF00]" : "group-hover:border-[#FF007A]"} transition-colors cursor-pointer`}>
                    <FileUp size={48} className="mb-4 group-hover:animate-bounce w-10 h-10 sm:w-12 sm:h-12" />
                    <span className="font-bold text-sm sm:text-base">DROP FILE HERE</span>
                    <span className="text-[10px] mt-2 opacity-50">MAX SIZE: 10MB</span>
                  </div>
                )}
              </div>

              {/* Password Input (Privacy Mode Only) */}
              {isSecret && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-6"
                >
                  <label className="text-xs sm:text-sm font-mono font-bold mb-3 block text-[#FF007A]">ENCRYPTION PASSWORD</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="SET DECRYPTION KEY (REQUIRED)"
                      className="w-full bg-zinc-900 border-2 border-[#FF007A] p-3 sm:p-4 pr-12 font-mono text-xs sm:text-sm text-white focus:outline-none focus:border-[#FF007A] focus:shadow-[4px_4px_0px_#FF007A] transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#FF007A] hover:scale-110 transition-transform cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  {!password.trim() && (
                    <p className="text-xs font-mono text-[#FF007A] mt-2 opacity-70">* Password required to upload in privacy mode</p>
                  )}
                </motion.div>
              )}

              {/* Action Button */}
          <motion.button
            whileHover={{ scale: 1.02, x: -4, y: -4, boxShadow: `8px 8px 0px ${isSecret ? '#FF007A' : '#CCFF00'}` }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSend}
            disabled={isUploading || (isSecret && !password.trim())}
            className={`w-full mt-6 py-3 sm:py-4 cursor-pointer font-black text-lg sm:text-xl flex items-center justify-center gap-3 transition-all ${isSecret ? "bg-[#FF007A] text-white" : "bg-[#CCFF00] text-black"} disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            UPLOAD {mode == 'text' ? "TEXT" : "FILE"} <Zap size={20} className="sm:w-6 sm:h-6" fill="currentColor" />
          </motion.button>
        </motion.div>

        {/* Loading State - Outside Container */}
        <AnimatePresence>
          {isUploading && (
            <motion.div
              ref={loadingRef}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-8 mb-20 flex flex-col items-center justify-center"
            >
              <HyperSpeedLoader />
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-8 text-xl sm:text-2xl font-black tracking-tight text-center px-4"
              >
                <span className={isSecret ? "text-[#FF007A]" : "text-[#CCFF00]"}>UPLOADING</span> TO THE VOID...
              </motion.p>
              <p className="text-xs font-mono mt-2 opacity-50">Vibes: immaculate ✨</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Success State - Outside Container */}
        <AnimatePresence>
          {isSubmitted && !isUploading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8"
            >
              <SuccessState onReset={() => { setIsSubmitted(false); setContent(""); setPassword(""); }} isSecret={isSecret} />
            </motion.div>
          )}
        </AnimatePresence>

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
              boxShadow: '4px 4px 0px #CCFF00',
            },
          }}
        />
      </div>
      {/* Stats Bento Grid */}
      <div className="w-full max-w-5xl mt-5 mb-8 px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {/* Total Files - Large */}
          <div className={`col-span-2 md:col-span-2 border-2 p-6 cursor-pointer transition-all group ${isSecret ? "border-[#FF007A] bg-[#0A0101] hover:bg-[#FF007A]" : "border-[#CCFF00] bg-[#0A0101] hover:bg-[#CCFF00]"}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`font-mono text-sm mb-1 transition-all ${isSecret ? "opacity-50 group-hover:text-black group-hover:opacity-100" : "opacity-50 group-hover:text-black group-hover:opacity-100"}`}>TOTAL UPLOADS</p>
                <h2 className={`text-5xl font-black transition-all ${isSecret ? "text-[#FF007A] group-hover:text-black" : "text-[#CCFF00] group-hover:text-black"}`}>{totalFiles}</h2>
                <p className={`font-mono text-xs mt-2 transition-all ${isSecret ? "opacity-30 group-hover:text-black group-hover:opacity-70" : "opacity-30 group-hover:text-black group-hover:opacity-70"}`}>FILES IN THE VOID</p>
              </div>
              <Plus size={48} className="opacity-20 group-hover:opacity-40 transition-all group-hover:text-black" />
            </div>
          </div>

          {/* Raw Text */}
          <div className="border-2 border-white bg-[#0A0101] p-4 hover:border-[#CCFF00] hover:bg-[#CCFF00] cursor-pointer transition-all group">
            <p className="font-mono text-sm font-bold opacity-50 mb-2 group-hover:text-black group-hover:opacity-100 transition-all">RAW_TEXT_INJECTS</p>
            <h3 className="text-3xl font-black group-hover:text-black transition-all">{fileStats.rawText}</h3>
            <p className="font-mono text-xs mt-1 opacity-30 group-hover:text-black group-hover:opacity-70 transition-all">Direct text input</p>
          </div>

          {/* Source Arrays */}
          <div className="border-2 border-white bg-[#0A0101] p-4 hover:border-[#CCFF00] hover:bg-[#CCFF00] cursor-pointer transition-all group">
            <p className="font-mono text-sm font-bold opacity-50 mb-2 group-hover:text-black group-hover:opacity-100 transition-all">SOURCE_ARRAYS</p>
            <h3 className="text-3xl font-black group-hover:text-black transition-all">{fileStats.sourceArrays}</h3>
            <p className="font-mono text-xs mt-1 opacity-30 group-hover:text-black group-hover:opacity-70 transition-all">.py, .js, .tsx, .sh, etc</p>
          </div>

          {/* Image Buffers */}
          <div className="border-2 border-white bg-[#0A0101] p-4 hover:border-[#FF007A] hover:bg-[#FF007A] cursor-pointer transition-all group">
            <p className="font-mono text-sm font-bold opacity-50 mb-2 group-hover:text-black group-hover:opacity-100 transition-all">IMAGE_BUFFERS</p>
            <h3 className="text-3xl font-black group-hover:text-black transition-all">{fileStats.imageBuffers}</h3>
            <p className="font-mono text-xs mt-1 opacity-30 group-hover:text-black group-hover:opacity-70 transition-all">.png, .jpg, .webp, .gif, etc</p>
          </div>

          {/* Document Payloads */}
          <div className="border-2 border-white bg-[#0A0101] p-4 hover:border-[#FF007A] hover:bg-[#FF007A] cursor-pointer transition-all group">
            <p className="font-mono text-sm font-bold opacity-50 mb-2 group-hover:text-black group-hover:opacity-100 transition-all">DOCUMENT_PAYLOADS</p>
            <h3 className="text-3xl font-black group-hover:text-black transition-all">{fileStats.documentPayloads}</h3>
            <p className="font-mono text-xs mt-1 opacity-30 group-hover:text-black group-hover:opacity-70 transition-all">.pdf files</p>
          </div>

          {/* Archived Blobs */}
          <div className="border-2 border-white bg-[#0A0101] p-4 hover:border-[#CCFF00] hover:bg-[#CCFF00] cursor-pointer transition-all group">
            <p className="font-mono text-sm font-bold opacity-50 mb-2 group-hover:text-black group-hover:opacity-100 transition-all">ARCHIVED_BLOBS</p>
            <h3 className="text-3xl font-black group-hover:text-black transition-all">{fileStats.archivedBlobs}</h3>
            <p className="font-mono text-xs mt-1 opacity-30 group-hover:text-black group-hover:opacity-70 transition-all">.zip, .rar, .tar.gz</p>
          </div>

          {/* Unknown Binary */}
          <div className="border-2 border-white bg-[#0A0101] p-4 hover:border-[#FF007A] hover:bg-[#FF007A] cursor-pointer transition-all group">
            <p className="font-mono text-sm font-bold opacity-50 mb-2 group-hover:text-black group-hover:opacity-100 transition-all">UNKNOWN_BINARY</p>
            <h3 className="text-3xl font-black group-hover:text-black transition-all">{fileStats.unknownBinary}</h3>
            <p className="font-mono text-xs mt-1 opacity-30 group-hover:text-black group-hover:opacity-70 transition-all">Unclassified data</p>
          </div>
        </div>
      </div>
      <div className="w-full max-w-5xl flex flex-col items-center justify-center mt-8 mb-4">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
          <div className="pr-0 sm:pr-8">
            <HyperSpeedLoader/>
          </div>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tighter leading-none">
            VOID<span className={isSecret ? "text-[#FF007A]" : "text-[#CCFF00]"}>-DROP</span>
          </h1>
        </div>
        {/* Made with Brain */}
        <div className="flex items-center justify-center gap-2 mt-6 opacity-50">
          <p className="font-mono text-xs">MADE WITH</p>
          <Brain size={16} className={isSecret ? "text-[#FF007A]" : "text-[#CCFF00]"} />
          <p className="font-mono text-xs">& VOID</p>
          <Zap size={16} className={isSecret ? "text-[#FF007A]" : "text-[#CCFF00]"} />
        </div>
      </div>
    </motion.main>
  );
}