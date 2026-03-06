import { motion } from "framer-motion";
import { Copy, Check, Sparkles, Lock, Unlock } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useState, useEffect } from "react";
import toast from 'react-hot-toast';
import { useAppSelector } from "@/store/hooks";
import { formatSize } from "@/lib/formatSize";

function SuccessState({ onReset, data }: { onReset: () => void; data?: any }) {
    const isSecret = useAppSelector((state) => state.privacy.isSecret);
    const accentColor = isSecret ? "#FF007A" : "#CCFF00";
    const [copied, setCopied] = useState(false);
    const [copiedLink, setCopiedLink] = useState(false);
    
    const uploadData = data?.data;
    const retrievalCode = uploadData?.code;
    
    if (!retrievalCode) return null;
    
    const shareLink = `${process.env.NEXT_PUBLIC_APP_URL}receive/${retrievalCode}`;
    const payloadSize = uploadData?.size || 0;
    const integrity = uploadData?.integrity || "VERIFIED";
    const security = uploadData?.security ? "ENCRYPTED" : "UNLOCKED";
    
    // Calculate time left until expiration
    const calculateTimeLeft = () => {
        if (!uploadData?.expires_at) return 10798;
        const expiresAt = new Date(uploadData.expires_at).getTime();
        const now = Date.now();
        return Math.max(0, Math.floor((expiresAt - now) / 1000));
    };
    
    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());
    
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

    const handleCopyCode = () => {
      navigator.clipboard.writeText(retrievalCode);
      setCopied(true);
      toast.success('CODE COPIED TO CLIPBOARD', {
        icon: <Check/>,
        style: {
          boxShadow: `4px 4px 0px ${accentColor}`,
        },
      });
      setTimeout(() => setCopied(false), 2000);
    };

    const handleCopyLink = () => {
      navigator.clipboard.writeText(shareLink);
      setCopiedLink(true);
      toast.success('LINK COPIED TO CLIPBOARD', {
        icon: <Check/>,
        style: {
          boxShadow: `4px 4px 0px ${accentColor}`,
        },
      });
      setTimeout(() => setCopiedLink(false), 2000);
    };

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", damping: 20 }}
            className="bg-black border-2 sm:border-4 border-white p-3 sm:p-4 md:p-8 relative overflow-hidden"
            style={{
                boxShadow: `6px 6px 0px ${accentColor}`
            }}
        >
            <div className="space-y-3 sm:space-y-4 md:space-y-6 relative z-10">
                {/* Header */}
                <div className="text-center border-b sm:border-b-2 border-white/20 pb-3 sm:pb-4 md:pb-6">
                    <motion.h2 
                        initial={{ y: -20 }}
                        animate={{ y: 0 }}
                        className="text-xl sm:text-2xl md:text-4xl font-black mb-2"
                        style={{ color: accentColor }}
                    >
                        PAYLOAD DEPLOYED
                    </motion.h2>
                    <p className="text-[9px] sm:text-[10px] md:text-xs font-mono opacity-50 tracking-widest">SHARE CREDENTIALS GENERATED</p>
                </div>
                
                {/* Status Report & QR Code Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 md:gap-8">
                    {/* Left: QR Code */}
                    <div className="flex justify-center items-center relative py-3 sm:py-4">
                        {/* Viewfinder Brackets */}
                        <div className="absolute -top-1 sm:-top-2 -left-1 sm:-left-2 w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 border-t-2 sm:border-t-4 border-l-2 sm:border-l-4" style={{ borderColor: accentColor }} />
                        <div className="absolute -top-1 sm:-top-2 -right-1 sm:-right-2 w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 border-t-2 sm:border-t-4 border-r-2 sm:border-r-4" style={{ borderColor: accentColor }} />
                        <div className="absolute -bottom-1 sm:-bottom-2 -left-1 sm:-left-2 w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 border-b-2 sm:border-b-4 border-l-2 sm:border-l-4" style={{ borderColor: accentColor }} />
                        <div className="absolute -bottom-1 sm:-bottom-2 -right-1 sm:-right-2 w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 border-b-2 sm:border-b-4 border-r-2 sm:border-r-4" style={{ borderColor: accentColor }} />

                        <div className="p-3 sm:p-4 md:p-6 bg-white">
                            <QRCodeSVG value={shareLink} size={200} level="H" bgColor="#FFFFFF" fgColor="#000000" className="w-full h-auto max-w-[140px] sm:max-w-[180px] md:max-w-[220px]" />
                        </div>
                    </div>
                    
                    {/* Right: Status Report */}
                    <div className="space-y-2 sm:space-y-3">
                        <h3 className="text-xs sm:text-sm font-mono font-bold mb-2 sm:mb-3" style={{ color: accentColor }}>STATUS_REPORT</h3>
                        
                        {/* Security Status */}
                        <div className="bg-zinc-900 border sm:border-2 border-white p-2 sm:p-3">
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-[10px] sm:text-xs font-mono opacity-50">Security:</span>
                                {uploadData?.security ? <Lock size={12} className="sm:w-[14px] sm:h-[14px]" style={{ color: accentColor }} /> : <Unlock size={12} className="sm:w-[14px] sm:h-[14px]" style={{ color: accentColor }} />}
                            </div>
                            <p className="text-xs sm:text-sm font-black" style={{ color: accentColor }}>{security}</p>
                        </div>
                        
                        {/* Payload Size */}
                        <div className="bg-zinc-900 border sm:border-2 border-white p-2 sm:p-3">
                            <p className="text-[10px] sm:text-xs font-mono opacity-50 mb-1">Payload_Size:</p>
                            <p className="text-xs sm:text-sm font-black" style={{ color: accentColor }}>{formatSize(payloadSize)}</p>
                        </div>
                        
                        {/* Integrity */}
                        <div className="bg-zinc-900 border sm:border-2 border-white p-2 sm:p-3">
                            <p className="text-[10px] sm:text-xs font-mono opacity-50 mb-1">Integrity:</p>
                            <p className="text-xs sm:text-sm font-black text-green-400">{integrity}</p>
                        </div>
                        
                        {/* Auto Shred Timer */}
                        <div className="border sm:border-2 border-white p-2 sm:p-3" style={{ backgroundColor: accentColor }}>
                            <p className="text-[10px] sm:text-xs font-mono font-bold mb-1 text-black">AUTO_SHRED</p>
                            <p className="text-xl sm:text-2xl font-black text-black font-mono">{formatTime(timeLeft)}</p>
                        </div>
                    </div>
                </div>

                {/* Retrieval Code */}
                <div>
                    <label className="text-[10px] sm:text-xs md:text-sm font-mono font-bold mb-2 sm:mb-3 block" style={{ color: accentColor }}>RETRIEVAL CODE</label>
                    <div 
                        onClick={handleCopyCode}
                        className={`bg-zinc-900 border sm:border-2 border-white px-3 sm:px-4 md:px-5 py-2 sm:py-3 md:py-4 flex items-center justify-between group cursor-pointer ${!isSecret ? "hover:border-[#CCFF00] hover:shadow-[4px_4px_0px_#CCFF00] sm:hover:shadow-[6px_6px_0px_#CCFF00]" : "hover:border-[#FF007A] hover:shadow-[4px_4px_0px_#FF007A] sm:hover:shadow-[6px_6px_0px_#FF007A]"} transition-all`}
                    >
                        <code className="text-sm sm:text-base md:text-xl font-black tracking-widest break-all" style={{ color: accentColor }}>
                            {retrievalCode}
                        </code>
                        <motion.div
                            animate={copied ? { scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] } : {}}
                            className="relative ml-2 sm:ml-3 flex-shrink-0"
                        >
                            {copied ? (
                                <>
                                    <Check size={16} className="sm:w-5 sm:h-5 md:w-6 md:h-6" style={{ color: accentColor }} />
                                    <Sparkles size={10} className="sm:w-3 sm:h-3 md:w-[14px] md:h-[14px] absolute -top-2 -right-2 animate-ping" style={{ color: accentColor }} />
                                </>
                            ) : (
                                <Copy size={14} className="sm:w-[18px] sm:h-[18px] md:w-5 md:h-5" style={{ color: accentColor }} />
                            )}
                        </motion.div>
                    </div>
                </div>

                {/* Share Link */}
                <div>
                    <label className="text-[10px] sm:text-xs md:text-sm font-mono font-bold mb-2 sm:mb-3 block" style={{ color: accentColor }}>SHARE LINK</label>
                    <div 
                        onClick={handleCopyLink}
                        className={`bg-zinc-900 border sm:border-2 border-white p-2 sm:p-3 md:p-4 flex items-center justify-between group cursor-pointer ${!isSecret ? "hover:border-[#CCFF00] hover:shadow-[4px_4px_0px_#CCFF00] sm:hover:shadow-[6px_6px_0px_#CCFF00]" : "hover:border-[#FF007A] hover:shadow-[4px_4px_0px_#FF007A] sm:hover:shadow-[6px_6px_0px_#FF007A]"} transition-all`}
                    >
                        <code className="text-[10px] sm:text-xs md:text-sm font-bold text-zinc-300 group-hover:text-white transition-colors break-all">{shareLink}</code>
                        <motion.div
                            animate={copiedLink ? { scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] } : {}}
                            className="ml-2 sm:ml-3 flex-shrink-0"
                        >
                            {copiedLink ? (
                                <Check size={14} className="sm:w-[18px] sm:h-[18px] md:w-5 md:h-5" style={{ color: accentColor }} />
                            ) : (
                                <Copy size={14} className="sm:w-[18px] sm:h-[18px] md:w-5 md:h-5" style={{ color: accentColor }} />
                            )}
                        </motion.div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

export default SuccessState;