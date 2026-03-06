import { motion } from "framer-motion";
import { useAppSelector } from "@/store/hooks";

interface ProgressBarProps {
  progress: number;
}

const ProgressBar = ({ progress }: ProgressBarProps) => {
  const isSecret = useAppSelector((state) => state.privacy.isSecret);
  const accentColor = isSecret ? "#FF007A" : "#CCFF00";
  const isReceive = window.location.href.includes("receive");
  const progressLabel = isReceive ? "RETRIEVAL_PROGRESS" : "TRANSFER_PROGRESS";

  return (
    <div className="w-full max-w-md mt-6 px-4">
      <div className="flex justify-between items-center mb-2">
        <span className="text-[9px] sm:text-xs font-mono font-bold" style={{ color: accentColor }}>{progressLabel}</span>
        <span className="text-sm sm:text-lg font-black font-mono" style={{ color: accentColor }}>{progress}%</span>
      </div>
      <div className="relative h-4 sm:h-6 bg-zinc-900 border sm:border-2 border-white overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ 
            width: `${progress}%`,
            boxShadow: `0 0 20px ${accentColor}40`
          }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="h-full relative"
          style={{ backgroundColor: accentColor }}
        >
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            className="absolute inset-0"
            style={{ backgroundColor: accentColor }}
          />
        </motion.div>
      </div>
    </div>
  );
};

export default ProgressBar;