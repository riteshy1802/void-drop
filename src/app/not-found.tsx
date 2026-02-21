"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { AlertTriangle, Home, Zap } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-void flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* 20px Grid Background from your globals.css */}
      <div className="fixed inset-0 pointer-events-none opacity-20" 
           style={{ 
             backgroundImage: 'linear-gradient(to right, #111 1px, transparent 1px), linear-gradient(to bottom, #111 1px, transparent 1px)', 
             backgroundSize: '20px 20px' 
           }} 
      />

      {/* Drifting "Void Particles" */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ y: "110vh", x: `${Math.random() * 100}vw`, opacity: 0 }}
            animate={{ y: "-10vh", opacity: [0, 1, 0] }}
            transition={{ 
              duration: Math.random() * 5 + 5, 
              repeat: Infinity, 
              delay: Math.random() * 10 
            }}
            className="absolute w-[2px] h-[20px] bg-lime"
          />
        ))}
      </div>

      <div className="z-10 text-center max-w-2xl">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="relative inline-block mb-8"
        >
          {/* Glitching 404 Text */}
          <h1 className="syne text-[12rem] font-black leading-none tracking-tighter text-white relative">
            404
            <motion.span 
              animate={{ x: [-2, 2, -1, 0], opacity: [0.8, 1, 0.9] }}
              transition={{ repeat: Infinity, duration: 0.2 }}
              className="absolute top-0 left-0 text-pink translate-x-[4px] translate-y-[4px] -z-10 select-none"
            >
              404
            </motion.span>
            <motion.span 
              animate={{ x: [2, -2, 1, 0], opacity: [0.8, 1, 0.9] }}
              transition={{ repeat: Infinity, duration: 0.15 }}
              className="absolute top-0 left-0 text-lime -translate-x-[4px] -translate-y-[4px] -z-20 select-none"
            >
              404
            </motion.span>
          </h1>
        </motion.div>

        <div className="brutalist-card !bg-black border-white shadow-[8px_8px_0px_0px_var(--secondary)] mb-8">
          <div className="flex items-center gap-3 mb-4 text-pink">
            <AlertTriangle size={28} strokeWidth={3} />
            <h2 className="syne font-black text-3xl sm:text-4xl uppercase tracking-tight">Sector Not Found</h2>
          </div>
          
          <p className="font-mono text-sm sm:text-base text-white/70 mb-6 leading-relaxed">
            THE PAYLOAD YOU ARE LOOKING FOR HAS EITHER BEEN <span className="text-lime">SHREDDED</span>, 
            <span className="text-pink"> EXPIRED</span>, OR NEVER EXISTED IN THIS CLUSTER. 
            YOUR CURRENT COORDINATES ARE OUTSIDE THE KNOWN VOID.
          </p>

          <div className="bg-zinc-900 p-3 border-2 border-white/10 font-mono text-[14px] text-left text-zinc-500 overflow-hidden">
            <p>&gt; ERROR_CODE: 0x000404_NULL_POINTER</p>
            <p>&gt; TRACE: RECOVERY_FAILED_NO_S3_OBJECT</p>
            <p>&gt; SYSTEM_STATUS: STABLE_BUT_LOST</p>
          </div>
        </div>
        <div className="flex items-center justify-center">
            <Link href="/">
            <motion.button
                whileHover={{ 
                scale: 1.05, 
                rotate: -1,
                boxShadow: "0px 0px 30px rgba(204, 255, 0, 0.4)"
                }}
                whileTap={{ scale: 0.95 }}
                className="bg-white text-black px-12 py-5 font-black syne text-2xl flex items-center gap-4 border-[3px] border-black shadow-[8px_8px_0px_0px_#CCFF00] transition-all cursor-pointer hover:bg-[#CCFF00]"
            >
                <Home size={28} strokeWidth={3} />
                RETURN_TO_BASE
                <Zap size={24} fill="currentColor" />
            </motion.button>
            </Link>
        </div>
      </div>

      {/* Bottom Status Bar */}
      <div className="fixed bottom-4 left-4 right-4 flex justify-between font-mono text-[10px] opacity-30 uppercase tracking-[0.3em]">
        <span>Try something better...</span>
        <span>Void-Drop v1.0.404</span>
      </div>
    </main>
  );
}