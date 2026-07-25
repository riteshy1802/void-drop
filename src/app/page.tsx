"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Zap, FileUp, Type, Eye, EyeOff, ChevronRight, X, File as FileIcon, RotateCcw } from "lucide-react";
import TabButton from "@/components/reusable/TabButton";
import SuccessState from "@/components/success/SuccessState";
import { Tooltip } from 'react-tooltip';
import HyperSpeedLoader from "@/components/loader/HyperSeepdLoader";
import ProgressBar from "@/components/loader/ProgressBar";
import toast from 'react-hot-toast';
import { useRouter } from "next/navigation";
import Character from "@/components/loader/Character";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toggleSecret } from "@/store/reducer/privacyStore";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { determineUploadType } from "@/lib/fileType";
import { encryptFile } from "@/lib/password-encrypt-decrypt";
// import MobileScreenLoader from "@/components/loader/MobileScreenLoader";

export default function VoidDrop() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const isSecret = useAppSelector((state) => state.privacy.isSecret);
  const isMobile = useAppSelector((state) => state.device.isMobile);
  const [mode, setMode] = useState<"text" | "file">("text");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [content, setContent] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadResponse, setUploadResponse] = useState<any>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadMessage, setUploadMessage] = useState("UPLOADING");
  const [isCheckingFile, setIsCheckingFile] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const MAX_CHARS = Number(process.env.NEXT_PUBLIC_MAX_CHARS);
  const MAX_FILE_SIZE = Number(process.env.NEXT_PUBLIC_MAX_FILE_SIZE); // 30MB
  const loadingRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryclient = useQueryClient();

  const {mutate:uploadFile} = useMutation({
    mutationFn:async({file, password, onProgress}: {file:File, password?: string, onProgress: (percent: number) => void})=>{
      const { data } = await axios.post("/api/sender", {
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        type: determineUploadType(file),
        ...(password && { password })
      });

      const result = data.data;

      // Fallback progress simulation for mobile
      let progressInterval: NodeJS.Timeout | null = null;
      let simulatedProgress = 0;
      
      if (isMobile) {
        progressInterval = setInterval(() => {
          simulatedProgress += Math.random() * 15;
          if (simulatedProgress < 90) {
            onProgress(Math.round(simulatedProgress));
          }
        }, 300);
      }

      const responseOfS3Upload = await axios.put(result.uploadUrl, file, {
        headers: { "Content-Type": file.type },
        onUploadProgress: (p) => {
           if (progressInterval) {
             clearInterval(progressInterval);
             progressInterval = null;
           }
           const percent = Math.round((p.loaded * 100) / (p.total || p.loaded));
           onProgress(percent);
        }
      });
      
      if (progressInterval) {
        clearInterval(progressInterval);
      }
      onProgress(100);
      
      let response;
      if(responseOfS3Upload.status===200){
        // update the status in the DB:  
        response = await axios.put("/api/sender", {
          id: result.id,
          fields: ['status'],
          values: ['COMPLETED']
        })
      }
      return {data: {code: result.code, ...response?.data.data}};
    },
    onSuccess: (data) => {
      // console.log('Upload result:', data);
      setUploadResponse(data);
      setIsUploading(false);
      setIsSubmitted(true);
      queryclient.invalidateQueries({ queryKey: ['metrics'] });
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || "Upload failed!";
      toast.error(message);
      setIsUploading(false);
    }
  })

  useEffect(() => {
    if (isUploading && loadingRef.current) {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setTimeout(() => {
        loadingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    }
  }, [isUploading]);

  useEffect(() => {
    if (!isUploading) {
      setUploadMessage("UPLOADING");
      return;
    }
    
    const timer1 = setTimeout(() => {
      if (isUploading) setUploadMessage(isSecret ? "ENCRYPTING PAYLOAD" : "PROCESSING DATA");
    }, 10000);
    
    const timer2 = setTimeout(() => {
      if (isUploading) setUploadMessage("ALMOST THERE");
    }, 20000);
    
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [isUploading, isSecret]);

  const handleSend = async() => {
    if ((content || uploadedFile) && (!isSecret || password.trim())) {
      setIsSubmitted(false);
      setIsUploading(true);
      setUploadProgress(0);
      
      let fileToUpload = uploadedFile;
      
      // Convert text to file if in text mode
      if (mode === "text" && content.trim()) {
        const blob = new Blob([content], { type: "text/plain" });
        fileToUpload = new (window.File as any)([blob], "raw-text.txt", { 
            type: "text/plain" 
        }) as File;
      }
      
      if (fileToUpload) {
        let finalFile = fileToUpload;
        
        // Encrypt if in secret mode
        if (isSecret && password.trim()) {
          const encryptedBlob = await encryptFile(fileToUpload, password);
          finalFile = new File([encryptedBlob], fileToUpload.name, { type: "application/octet-stream" });
        }
        
        uploadFile({ 
          file: finalFile, 
          password: isSecret && password.trim() ? password : undefined,
          onProgress: (percent) => setUploadProgress(percent)
        });
      }
    }
  };

  const handleFileSelect = async (file: File) => {
    if (file.size > MAX_FILE_SIZE) {
      toast.error('File size exceeds 30MB limit');
      return;
    }
    
    setIsCheckingFile(true);
    setFileError(null);
    setUploadedFile(file);
    
    try {
      const text = await file.text();
      if (!text.trim()) {
        setFileError('No content in the file found');
      }
    } catch (error) {
      setFileError('Unable to read file content');
    } finally {
      setIsCheckingFile(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <motion.main 
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '-100%' }}
      transition={{ type: "spring", damping: 20 }}
      className={`flex flex-col !pb-20 items-center pt-28 sm:pt-28 p-2 sm:p-4 transition-colors overflow-x-hidden ${isSecret ? "bg-[#0a0005]" : ""}`}
    >
      {/* Privacy Mode Hint Banner */}
      <AnimatePresence>
        {!isSecret && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="fixed top-0 left-0 right-0 z-50 flex justify-center px-3 py-3"
            style={{ background: "rgba(10,10,10,0.55)", backdropFilter: "blur(6px)" }}
          >
            <div className="border border-dashed border-[#CCFF00]/50 px-4 py-1.5 flex items-center gap-2 text-[11px] sm:text-xs font-mono tracking-widest uppercase"
              style={{ background: "rgba(204,255,0,0.04)" }}>
              <Shield size={12} className="text-[#CCFF00] shrink-0" />
              <span className="text-white/70">
                Toggle <span className="text-[#CCFF00]">Privacy Mode</span> to send files &amp; text securely — end-to-end encrypted.
              </span>
              <button
                onClick={() => dispatch(toggleSecret())}
                className="ml-2 text-[#CCFF00] border border-dashed border-[#CCFF00]/40 px-2 py-0.5 hover:bg-[#CCFF00]/10 transition-colors cursor-pointer shrink-0"
              >
                ENABLE
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scanline Overlay for Secret Mode */}
      {isSecret && (
        <div className="pointer-events-none fixed inset-0 z-50 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] animate-pulse" />
      )}

      <div className="w-full max-w-5xl z-10 px-2 sm:px-4">
        <header className="mb-10 sm:mb-8 flex justify-between items-end flex-wrap gap-3 sm:gap-4">
          <div>
            <div className="flex relative">
              <h1 className="text-3xl sm:text-4xl md:text-6xl font-black tracking-tighter leading-none">
                VOID<span className={isSecret ? "text-[#FF007A]" : "text-[#CCFF00]"}>-DROP</span>
              </h1>
              <div className="absolute">
                <Character/>
              </div>
            </div>
            <p className="font-mono text-[9px] sm:text-[10px] md:text-xs mt-2 uppercase tracking-widest opacity-70">
              {isSecret ? "PROTOCOL: CLASSIFIED" : "Secure Temporary Payload Delivery"}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              data-tooltip-id="my-tooltip" 
              data-tooltip-content={!isSecret ? "Privacy mode" : "Public Mode"}
              data-tooltip-place="top"
              onClick={() => dispatch(toggleSecret())}
              className={`p-1.5 sm:p-2 border sm:border-2 cursor-pointer transition-all ${isSecret ? "border-[#FF007A] text-[#FF007A] shadow-[2px_2px_0px_#FF007A]" : "border-white opacity-50"}`}
            >
              <Shield size={16} className="sm:w-5 sm:h-5" />
            </button>
            <button
              onClick={() => router.push('/receive')}
              className={`px-2 sm:px-3 py-1.5 sm:py-2 border sm:border-2 cursor-pointer transition-all flex items-center gap-1 sm:gap-2 font-mono text-[10px] sm:text-xs font-bold ${isSecret ? "border-[#FF007A] hover:bg-[#FF007A]" : "border-[#CCFF00] hover:bg-[#CCFF00] hover:text-black"}`}
            >
              RETRIEVE <ChevronRight size={14} className="sm:w-4 sm:h-4" />
            </button>
            <Tooltip id="my-tooltip" />
          </div>
        </header>

        <motion.div
          className={`brutalist-card transition-colors duration-300 ${isSecret ? "border-[#FF007A] shadow-[#FF007A]" : "border-white shadow-[#CCFF00]"} !p-4 sm:!p-3 md:!p-4 lg:!p-6`}
        >
              {/* Tabs */}
              <div className="flex gap-0 mb-4 sm:mb-6 flex-wrap">
                <TabButton
                  active={mode === "text"}
                  onClick={() => setMode("text")}
                  icon={<Type size={18} />}
                  label="RAW TEXT"
                />
                <TabButton
                  active={mode === "file"}
                  onClick={() => setMode("file")}
                  icon={<FileUp size={18} />}
                  label="FILE PAYLOAD"
                />
              </div>

              {/* Input Area */}
              <div className="relative group">
                {mode === "text" ? (
                  <div className="relative">
                    <textarea
                      value={content}
                      onChange={(e) => {
                        setContent(e.target.value);
                        e.target.style.height = 'auto';
                        e.target.style.height = Math.min(e.target.scrollHeight, window.innerHeight * 0.8) + 'px';
                      }}
                      placeholder="ENTER DATA TO BE VOIDED..."
                      className={`w-full min-h-[25vh] max-h-[50vh] bg-zinc-900 border-2 border-white p-3 sm:p-4 font-mono text-xs sm:text-sm focus:outline-none ${!isSecret ? "focus:border-[#CCFF00]" : "focus:border-[#FF007A]"} transition-colors resize-none overflow-y-auto`}
                      style={{ height: '25vh' }}
                    />
                    <div className="absolute bottom-2 p-1 right-1 bg-black text-xs font-mono">
                      <span className={content.length > MAX_CHARS ? (isSecret ? "text-[#FF007A]" : "text-red-500") : "text-white"}>
                        {content.length}
                      </span>
                      <span className="text-white">/{MAX_CHARS}</span>
                    </div>
                  </div>
                ) : (
                  <>
                    {!uploadedFile ? (
                      <div
                        onDrop={handleDrop}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onClick={() => fileInputRef.current?.click()}
                        className={`w-full h-64 border-2 border-dashed flex flex-col items-center justify-center transition-all duration-300 cursor-pointer ${
                          isDragging
                            ? isSecret
                              ? "border-[#FF007A] bg-[#FF007A]/20 shadow-[0_0_40px_rgba(255,0,122,0.6)] scale-[1.02]"
                              : "border-[#CCFF00] bg-[#CCFF00]/20 shadow-[0_0_40px_rgba(204,255,0,0.6)] scale-[1.02]"
                            : isSecret
                            ? "border-white bg-zinc-900 group-hover:border-[#FF007A] group-hover:bg-[#FF007A]/5"
                            : "border-white bg-zinc-900 group-hover:border-[#CCFF00] group-hover:bg-[#CCFF00]/5"
                        }`}
                      >
                        <FileUp 
                          size={48} 
                          className={`mb-4 w-10 h-10 sm:w-12 sm:h-12 transition-all duration-300 ${
                            isDragging 
                              ? isSecret
                                ? "text-[#FF007A] animate-bounce scale-110"
                                : "text-[#CCFF00] animate-bounce scale-110"
                              : "group-hover:animate-bounce"
                          }`} 
                        />
                        <span className={`font-bold text-sm sm:text-base transition-colors duration-300 ${
                          isDragging && (isSecret ? "text-[#FF007A]" : "text-[#CCFF00]")
                        }`}>
                          {isDragging ? "RELEASE TO UPLOAD" : "DROP FILE HERE"}
                        </span>
                        <span className="text-[10px] mt-2 opacity-50">OR CLICK TO BROWSE</span>
                        <span className="text-[10px] mt-1 opacity-50">MAX SIZE: 30MB</span>
                        <input
                          ref={fileInputRef}
                          type="file"
                          onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                          className="hidden"
                        />
                      </div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ 
                          opacity: 1, 
                          scale: 1,
                          backgroundColor: isDragging 
                            ? isSecret 
                              ? 'rgba(255, 0, 122, 0.15)' 
                              : 'rgba(204, 255, 0, 0.15)'
                            : 'rgb(24, 24, 27)'
                        }}
                        whileHover={{ 
                          scale: 1.01,
                          boxShadow: isSecret ? '0 0 15px rgba(255, 0, 122, 0.2)' : '0 0 15px rgba(204, 255, 0, 0.2)'
                        }}
                        transition={{ duration: 0.2 }}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDragging(false);
                          const file = e.dataTransfer.files[0];
                          if (file) handleFileSelect(file);
                        }}
                        className={`w-full border-2 p-4 transition-all cursor-pointer relative overflow-hidden ${
                          isDragging
                            ? isSecret
                              ? "border-[#FF007A] shadow-[0_0_30px_rgba(255,0,122,0.5)]"
                              : "border-[#CCFF00] shadow-[0_0_30px_rgba(204,255,0,0.5)]"
                            : isSecret
                            ? "border-[#FF007A]"
                            : "border-[#CCFF00]"
                        }`}
                      >
                        {isDragging && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className={`absolute inset-0 border-4 border-dashed pointer-events-none ${
                              isSecret ? "border-[#FF007A] bg-[#FF007A]/20" : "border-[#CCFF00] bg-[#CCFF00]/20"
                            }`}
                          >
                            <div className="absolute inset-0 flex items-center justify-center">
                              <motion.div
                                animate={{ scale: [1, 1.1, 1] }}
                                transition={{ repeat: Infinity, duration: 1 }}
                              >
                                <FileUp size={48} className={isSecret ? "text-[#FF007A]" : "text-[#CCFF00]"} />
                              </motion.div>
                            </div>
                          </motion.div>
                        )}
                        <div draggable={false} className="flex items-center justify-between gap-2 sm:gap-3 relative z-10">
                          <div className="flex items-start gap-2 sm:gap-3 flex-1 min-w-0">
                            <motion.div 
                              whileHover={{ rotate: [0, -5, 5, 0] }}
                              transition={{ duration: 0.3 }}
                              className={`p-2 sm:p-3 border sm:border-2 transition-all ${
                                isSecret ? "border-[#FF007A] bg-[#FF007A]/10" : "border-[#CCFF00] bg-[#CCFF00]/10"
                              }`}
                            >
                              <FileIcon size={20} className={`sm:w-6 sm:h-6 ${isSecret ? "text-[#FF007A]" : "text-[#CCFF00]"}`} />
                            </motion.div>
                            <div className="flex-1 min-w-0">
                              <p className="font-mono font-bold text-xs sm:text-sm truncate">{uploadedFile.name}</p>
                              <p className="font-mono text-[10px] sm:text-xs opacity-50 mt-1">{formatFileSize(uploadedFile.size)}</p>
                              <p className="font-mono text-[9px] sm:text-[10px] opacity-30 mt-1 uppercase">{uploadedFile.type || 'Unknown type'}</p>
                            </div>
                          </div>
                          <div className="flex items-center justify-end">
                            <div className="mr-2 sm:mr-3">
                              {isCheckingFile && (
                                <p className="font-mono text-[10px] sm:text-xs text-yellow-500 mt-1 flex items-center gap-1">
                                  <span className="animate-spin"><RotateCcw size={12} className="sm:w-[14px] sm:h-[14px]"/></span> Checking...
                                </p>
                              )}
                              {fileError && (
                                <p className={`font-mono text-[10px] sm:text-xs mt-1 ${isSecret ? "text-[#FF007A]" : "text-red-500"}`}>
                                  {fileError}
                                </p>
                              )}
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setUploadedFile(null);
                              }}
                              className={`p-1.5 sm:p-2 cursor-pointer border sm:border-2 transition-all hover:scale-110 hover:rotate-90 ${
                                isSecret
                                  ? "border-[#FF007A] text-[#FF007A] hover:bg-[#FF007A] hover:text-white"
                                  : "border-[#CCFF00] text-[#CCFF00] hover:bg-[#CCFF00] hover:text-black"
                              }`}
                            >
                              <X size={14} className="sm:w-4 sm:h-4" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </>
                )}
              </div>

              {/* Password Input (Privacy Mode Only) */}
              {isSecret && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-4 sm:mt-6"
                >
                  <label className="text-[10px] sm:text-xs md:text-sm font-mono font-bold mb-2 sm:mb-3 block text-[#FF007A]">ENCRYPTION PASSWORD</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="SET DECRYPTION KEY (REQUIRED)"
                      className="w-full bg-zinc-900 border sm:border-2 border-[#FF007A] p-3 sm:p-3 md:p-4 pr-10 sm:pr-12 font-mono text-[13px] sm:text-xs md:text-sm text-white focus:outline-none focus:border-[#FF007A] focus:shadow-[2px_2px_0px_#FF007A] sm:focus:shadow-[4px_4px_0px_#FF007A] transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 text-[#FF007A] hover:scale-110 transition-transform cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={16} className="sm:w-5 sm:h-5" /> : <Eye size={16} className="sm:w-5 sm:h-5" />}
                    </button>
                  </div>
                  {!password.trim() && (
                    <p className="text-[10px] sm:text-xs font-mono text-[#FF007A] mt-2 opacity-70">* Password required to upload in privacy mode</p>
                  )}
                </motion.div>
              )}

              {/* Action Button */}
          <motion.button
            whileHover={!(isUploading || (isSecret && !password.trim()) || (mode === "file" && !uploadedFile)) ? { scale: 1.02, x: -4, y: -4, boxShadow: '8px 8px 0px #fff' } : {}}
            whileTap={!(isUploading || (isSecret && !password.trim()) || (mode === "file" && !uploadedFile)) ? { scale: 0.98 } : {}}
            onClick={handleSend}
            disabled={isUploading || (isSecret && !password.trim()) || (mode === "file" && (!uploadedFile || isCheckingFile || !!fileError)) || (mode === "text" && (!content.trim() || content.length > MAX_CHARS))}
            className={`w-full mt-4 sm:mt-6 py-2.5 sm:py-3 md:py-4 cursor-pointer font-black text-base sm:text-lg md:text-xl flex items-center justify-center gap-2 sm:gap-3 transition-all ${isSecret ? "bg-[#FF007A] text-white" : "bg-[#CCFF00] text-black"} disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            UPLOAD {mode == 'text' ? "TEXT" : "FILE"} <Zap size={18} className="sm:w-5 sm:h-5 md:w-6 md:h-6" fill="currentColor" />
          </motion.button>
        </motion.div>
        {/* <MobileScreenLoader/> */}

        {/* Loading State - Outside Container */}
        <AnimatePresence>
          {isUploading && (
            <motion.div
              ref={loadingRef}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="min-h-[60vh] sm:min-h-0 mt-6 sm:mt-8 mb-12 sm:mb-20 flex flex-col items-center justify-center px-4 overflow-hidden"
            >
              <HyperSpeedLoader />
              <ProgressBar progress={uploadProgress} />
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-6 sm:mt-8 text-base sm:text-lg md:text-2xl font-black tracking-tight text-center"
              >
                <span className={isSecret ? "text-[#FF007A]" : "text-[#CCFF00]"}>{uploadMessage}</span> TO THE VOID...
              </motion.p>
              <p className="text-[10px] sm:text-xs font-mono mt-2 opacity-50">Vibes: immaculate ✨</p>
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
              <SuccessState 
                onReset={() => { 
                  setIsSubmitted(false); 
                  setContent(""); 
                  setPassword(""); 
                  setUploadedFile(null); 
                  setUploadResponse(null);
                }} 
                data={uploadResponse}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.main>
  );
}