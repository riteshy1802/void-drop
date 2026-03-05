"use client";

import { motion } from "framer-motion";
import { AlertTriangle, ShieldAlert, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import Character from "@/components/loader/Character";

export default function Suspicious() {
  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen flex items-center justify-center p-4 bg-[#0a0a0a] relative overflow-hidden"
    >
      <div className="w-full max-w-3xl z-10">
        {/* Logo Header */}
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-center mb-8"
        >
          <div className="flex justify-center items-center gap-2 mb-4">
            <h1 className="text-4xl sm:text-5xl font-black tracking-tighter">
              VOID<span className="text-[#FF007A]">-DROP</span>
            </h1>
            <div className="relative -top-2">
              <Character />
            </div>
          </div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#CCFF00]">
            SECURITY PROTOCOL ACTIVATED
          </p>
        </motion.div>

        {/* Main Alert Card */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.4, type: "spring", damping: 15 }}
          className="bg-black border-4 border-[#FF007A] p-6 sm:p-10 relative"
          style={{ boxShadow: "12px 12px 0px #FF007A" }}
        >
          {/* Pulsing Alert Icon */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <ShieldAlert size={80} className="text-[#FF007A]" strokeWidth={2.5} />
              <motion.div
                animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0, 0.4] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 border-4 border-[#FF007A] rounded-full"
              />
            </div>
          </div>

          {/* Alert Header */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-center mb-6 border-b-2 border-[#FF007A]/30 pb-6"
          >
            <h2 className="text-3xl sm:text-4xl font-black text-[#FF007A] mb-3 flex items-center justify-center gap-3">
              <AlertTriangle size={32} />
              SUSPICIOUS FILE
              <AlertTriangle size={32} />
            </h2>
            <p className="font-mono text-sm sm:text-base text-white/80">
              POTENTIAL SECURITY THREAT DETECTED
            </p>
          </motion.div>

          {/* Warning Messages */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="space-y-4 mb-8"
          >
            <div className="bg-[#FF007A]/10 border-2 border-[#FF007A] p-4">
              <p className="font-mono text-xs sm:text-sm text-white leading-relaxed">
                <span className="text-[#FF007A] font-bold">⚠ WARNING:</span> This
                payload has been flagged by our security systems. The content may
                contain malicious code, viruses, or other harmful elements.
              </p>
            </div>

            <div className="bg-zinc-900 border-2 border-[#CCFF00]/30 p-4 relative overflow-hidden">
              <motion.div
                animate={{ x: ['-100%', '100%'] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 bg-gradient-to-r from-transparent via-[#CCFF00]/20 to-transparent"
              />
              <p className="font-mono text-xs sm:text-sm text-white/70 leading-relaxed relative z-10">
                For your safety, access to this content has been{" "}
                <span className="text-[#CCFF00] font-bold">BLOCKED</span>. If you
                believe this is an error, please contact the sender through a
                secure channel.
              </p>
            </div>

            {/* Security Indicators */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
              <div className="bg-black border-2 border-[#FF007A] p-3 text-center">
                <p className="text-xs font-mono text-[#CCFF00] mb-1">THREAT LEVEL</p>
                <p className="text-lg font-black text-[#FF007A]">HIGH</p>
              </div>
              <div className="bg-black border-2 border-[#FF007A] p-3 text-center">
                <p className="text-xs font-mono text-[#CCFF00] mb-1">STATUS</p>
                <p className="text-lg font-black text-[#FF007A]">QUARANTINED</p>
              </div>
              <div className="bg-black border-2 border-[#FF007A] p-3 text-center">
                <p className="text-xs font-mono text-[#CCFF00] mb-1">ACTION</p>
                <p className="text-lg font-black text-[#FF007A]">BLOCKED</p>
              </div>
            </div>
          </motion.div>

          {/* Back to Safety Button */}
          <motion.button
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 1 }}
            whileHover={{
              scale: 1.02,
              x: -4,
              y: -4,
              boxShadow: "8px 8px 0px #fff",
            }}
            whileTap={{ scale: 0.98 }}
            onClick={() => router.push("/")}
            className="w-full bg-[#FF007A] text-white py-4 font-black text-lg sm:text-xl flex items-center justify-center gap-3 cursor-pointer transition-all border-2 border-white"
          >
            <ArrowLeft size={24} />
            BACK TO SAFETY
          </motion.button>

          {/* Footer Note */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="text-center text-xs font-mono text-white/40 mt-6"
          >
            VOID-DROP SECURITY SYSTEM • ALWAYS VIGILANT
          </motion.p>
        </motion.div>

        {/* Bottom Warning Strip */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.4 }}
          className="mt-6 bg-[#CCFF00] border-2 border-white p-3 text-center"
        >
          <p className="font-mono text-xs sm:text-sm font-bold text-black">
            🛡️ YOUR SECURITY IS OUR PRIORITY • STAY SAFE IN THE VOID
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}
