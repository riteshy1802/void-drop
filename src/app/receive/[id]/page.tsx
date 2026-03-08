"use client";

import React, { useState, useEffect, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MetadataSidebar } from "@/components/receive/MetaSidebar";
import { PayloadViewer } from "@/components/receive/PayloadViewer";
import { ChevronLeft, Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { Loading } from "@/components/loader/Loading";
import LoadingScreenAfterCodeInput from "@/components/loader/LoadingScreenAfterCodeInput";
import { Toaster, toast } from 'react-hot-toast';
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setSecret } from "@/store/reducer/privacyStore";

import { decryptFile } from "@/lib/password-encrypt-decrypt";
// import { CodePreview } from "@/components/preview/Code";
// import { CSVPreview } from "@/components/preview/CSV";
// import { MarkdownPreview } from "@/components/preview/Markdown";
// import { ImagePreview } from "@/components/preview/ImagePreview";
// import { PDFPreview } from "@/components/preview/PDF";
// import { DefaultCard } from "@/components/preview/DefaultCard";

export type Payload = {
  id: string;
  name: string;
  size: number;
  mime_type: string;
  created_at: string;
  expires_at: string;
  type: string;
  s3_key: string;
  status: string;
  isProtected: boolean;
};

export default function DirectLinkPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isVerifying, setIsVerifying] = useState(true);
  const [isExtracting, setIsExtracting] = useState(false);
  const [payload, setPayload] = useState<Payload | null>(null);
  const [passwordError, setPasswordError] = useState("");
  const [extractionStartTime, setExtractionStartTime] = useState(Date.now());
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [decryptedBlob, setDecryptedBlob] = useState<Blob | null>(null);
  const [hasVerified, setHasVerified] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const isSecret = useAppSelector((state) => state.privacy.isSecret);

  useEffect(() => {
    setIsMobile(window.innerWidth < 640);
  }, []);

  const getCloudFrontUrl = (s3Key: string) => {
    return `/get-file/${s3Key}`;
  };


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
        setIsExtracting(true);
        setExtractionStartTime(Date.now());
        getFileUrl('');
      }
    },
    onError: (error: any) => {
      if (error.response?.status === 404) {
        toast.error('Upload not found, or shredded.');
        setTimeout(() => {
          setIsVerifying(false);
          router.push('/receive');
        }, 1500);
      } else {
        setIsVerifying(false);
        toast.error('Verification failed. Please try again.', {
          duration: 3000
        });
        setTimeout(() => router.push('/receive'), 2000);
      }
    }
  });

  const {mutate:getFileUrl} = useMutation({
    mutationKey:['get-file-url', unwrappedParams.id],
    mutationFn:async(pwd: string)=>{
        const formData = new FormData();
        formData.append('password', pwd);
        const {data} = await axios.post(`/api/receiver/${unwrappedParams.id}`, formData);
        return data;
    },
    onSuccess:(data)=>{
        if (data.data) {
          setPayload(data.data);
          const cloudFrontUrl = getCloudFrontUrl(data.data.s3_key);
          if (cloudFrontUrl) {
            setFileUrl(cloudFrontUrl);
            setDownloadProgress(20);
          }
        }
    },
    onError:(error: any)=>{
        setIsExtracting(false);
        const message = error.response?.data?.message || "Failed to retrieve file";
        setPasswordError(message);
        setShowPasswordModal(true);
        toast.error(message);
    }
  });

  useEffect(() => {
    if (fileUrl) {
      downloadFile();
    }
  }, [fileUrl]);

  const {mutate:downloadFile} = useMutation({
    mutationKey:['download-file'],
    mutationFn:async()=>{
        if (!fileUrl) throw new Error('No file URL available');
        
        // Simulate initial connection delay
        setDownloadProgress(25);
        await new Promise(resolve => setTimeout(resolve, 300));
        setDownloadProgress(30);
        
        const {data} = await axios.get(fileUrl, {
          responseType: 'blob',
          onDownloadProgress: (progressEvent) => {
            if (progressEvent.total) {
              const loaded = progressEvent.loaded;
              const total = progressEvent.total;
              // Map download progress from 30% to 85%
              const downloadPercent = (loaded / total) * 55 + 30;
              setDownloadProgress(Math.round(downloadPercent));
            } else {
              // Fallback if total is unknown - simulate progress
              const loaded = progressEvent.loaded;
              const estimatedProgress = Math.min(30 + (loaded / (1024 * 1024)) * 10, 80);
              setDownloadProgress(Math.round(estimatedProgress));
            }
          }
        });
        return data;
    },
    onSuccess:async(blob)=>{
        setDownloadProgress(85);
        if (isSecret && currentPassword) {
          setDownloadProgress(88);
          try {
            const decryptedBlob = await decryptFile(blob, currentPassword);
            setDecryptedBlob(decryptedBlob);
            setDownloadProgress(95);
            await new Promise(resolve => setTimeout(resolve, 200));
            setDownloadProgress(100);
            setTimeout(() => setIsExtracting(false), 500);
          } catch (error) {
            setIsExtracting(false);
            setPasswordError('Decryption failed. Invalid password.');
            setShowPasswordModal(true);
            toast.error('Decryption failed. Invalid password.');
          }
        } else {
          setDownloadProgress(95);
          await new Promise(resolve => setTimeout(resolve, 200));
          setDownloadProgress(100);
          setTimeout(() => setIsExtracting(false), 500);
        }
    },
    onError:(error: any)=>{
        if (error.response?.status === 403) {
          const message = error.response?.data?.message || "Access denied to file";
          toast.error(message);
          setTimeout(() => {
            router.push('/receive');
          }, 2000);
        } else if (error.response?.status === 429) {
          toast.error(error.response?.data?.message || "Too many requests. Please try again later.");
          setTimeout(() => router.push('/receive'), 2000);
        } else {
          setIsExtracting(false);
          toast.error(error.response?.data?.message || "Failed to download file");
        }
    }
  });
  

useEffect(() => {
    if (!hasVerified) {
      dispatch(setSecret(false));
      setIsVerifying(true);
      setTimeout(() => {
        checkStep();
        setHasVerified(true);
      }, 1500);
    }
  }, [unwrappedParams.id, hasVerified]);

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
    setCurrentPassword(password);

    getFileUrl(password);
  };

  return (
    <motion.main
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: "spring", damping: 20 }}
      className="min-h-[60vh] sm:min-h-screen flex flex-col items-center pt-20 sm:pt-20 px-2 py-4 sm:py-6 lg:p-6 relative"
      style={{
        backgroundColor: isSecret ? "#0a0005" : "var(--background)",
        transition: "background-color 0.5s ease"
      }}
    >
      {/* Scanline overlay */}
      {isSecret && (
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
              className="bg-[#0a0005] border-2 sm:border-4 border-white p-4 sm:p-6 md:p-8 w-full relative"
              style={{ boxShadow: '6px 6px 0px #FF007A', maxWidth: '600px' }}
            >
              <h2 className="text-xl sm:text-3xl md:text-4xl font-black syne mb-2 sm:mb-3 text-white">PASSWORD PROTECTED</h2>
              <p className="font-mono text-[10px] sm:text-xs text-[#FF007A] mb-4 sm:mb-8 tracking-widest">IDENTIFICATION REQUIRED</p>

              {passwordError && (
                <div className="mb-3 sm:mb-4 p-2 sm:p-3 border sm:border-2 border-[#FF007A] bg-[#FF007A]/10">
                  <p className="font-mono text-xs sm:text-sm text-[#FF007A] font-bold">{passwordError}</p>
                </div>
              )}

              <form onSubmit={handleDecrypt} className="space-y-4 sm:space-y-6">
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="ENTER DECRYPTION KEY"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-zinc-900 border sm:border-2 border-white p-3 sm:p-4 pr-10 sm:pr-12 font-mono text-xs sm:text-sm text-white focus:outline-none focus:border-[#FF007A] transition-colors"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} className="sm:w-[18px] sm:h-[18px]" /> : <Eye size={16} className="sm:w-[18px] sm:h-[18px]" />}
                  </button>
                </div>
                <div className="flex gap-2 sm:gap-3 mt-auto">
                  <button
                    type="button"
                    onClick={() => router.push('/receive')}
                    className="flex-1 bg-zinc-900 border sm:border-2 border-white text-white py-3 sm:py-4 font-black syne text-sm sm:text-lg hover:bg-white hover:text-black transition-all cursor-pointer"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    disabled={!password.trim()}
                    className="flex-1 bg-white text-black py-3 sm:py-4 font-black syne text-sm sm:text-lg hover:bg-[#FF007A] hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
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
            className="w-full flex items-center justify-center"
          >
            <Loading text={"VERIFYING ACCESS..."} bgColor={isSecret ? "#0a0005" : "var(--background)"} />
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
            className="w-full flex items-center justify-center #0a0a0a"
          >
            <LoadingScreenAfterCodeInput 
              startTime={extractionStartTime}
              externalProgress={downloadProgress}
              isProtected={isSecret}
            />
          </motion.div>
        )}
      </AnimatePresence>
      <div className="w-full">
      {/* <CodePreview filename="hello.tsx" code={`export default function Home() {
  return (
    <div>
      <h1>Hello World</h1>
    </div>
  );
}`}/>
      <CSVPreview
        content={`
id,name,email,amount,status,joined_date,notes
1,Homer Simpson,homer@springfield.com,1200.50,active,2024-01-15,"Enjoys donuts, sector 7G"
2,Seymour Skinner,a@b.c,4500.00,on_leave,2023-11-20,"Strict, lives with mother"
3,Bart Simpson,bart@spring.field,-50.25,suspended,2024-02-10,
4,"Burns, Montgomery",hi@bye.cya,999999.99,active,1900-05-01,"Excellent! (Uses ""quotes"" in notes)"
5,Lisa Simpson,lisa@jazz.org,0.00,active,2024-02-15,"Plays Saxophone, 🎷"
6,Waylon Smithers,ok@hey.bye,3200.00,,2021-08-17,"Loyal assistant"  
        `}
        filename="employees.csv"
      />
      <MarkdownPreview
        content={`# Void Transmission 01

This is a **secure markdown** payload.

### System Specs
| Module | Status | Latency |
| :--- | :--- | :--- |
| Encryption | Active | 0.2ms |
| S3 Bridge | Linked | 45ms |

### Deployment Script
\`\`\`bash
# Shred the temporary logs
rm -rf ./tmp/*.log
echo "Void cleared."
\`\`\`

- [x] Data Encrypted
- [ ] Retrieval Confirmed
          `}
      />
      <ImagePreview
        src="https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?auto=format&fit=crop&w=1000&q=80" 
        filename="developer_setup.webp" 
        type="IMAGE_RASTER" 
      />
      <PDFPreview fileUrl={"https://conasems-ava-prod.s3.sa-east-1.amazonaws.com/aulas/ava/dummy-1641923583.pdf"}/>
      <DefaultCard filename="Hello.txt" src="https://conasems-ava-prod.s3.sa-east-1.amazonaws.com/aulas/ava/dummy-1641923583.pdf" /> */}
      </div>

      <div className="w-full max-w-[95%] lg:max-w-[80%] z-10">
        {/* Payload Display */}
        <AnimatePresence>
          {payload && !isExtracting && !showPasswordModal && !isVerifying && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col lg:flex-row gap-6 items-start"
            >
              <div className="w-full lg:flex-1 min-w-0">
                {/* {console.log('Rendering with currentPassword:', currentPassword, 'length:', currentPassword?.length)} */}
                <PayloadViewer payload={payload} password={currentPassword} />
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
            border: '2px solid #fff',
            borderRadius: '0',
            padding: '12px 16px',
            fontFamily: 'JetBrains Mono, monospace',
            fontWeight: 'bold',
            fontSize: isMobile ? '12px' : '16px',
            minWidth: '250px',
            boxShadow: isSecret ? '3px 3px 0px #FF007A' : '3px 3px 0px #CCFF00',
          },
        }}
      />
    </motion.main>
  );
}