"use client";

import { useState, useEffect } from "react";
import DataInterceptor from "./RetrieveLoader";
import ProgressBar from "./ProgressBar";
import { useAppSelector } from "@/store/hooks";

interface LoadingScreenAfterCodeInputProps {
  startTime?: number;
  externalProgress?: number;
  isProtected?: boolean;
}

export default function LoadingScreenAfterCodeInput({ startTime = Date.now(), externalProgress, isProtected = false }: LoadingScreenAfterCodeInputProps) {
  const isSecret = useAppSelector((state) => state.privacy.isSecret);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("RETRIEVING DATA");
  const [elapsedTime, setElapsedTime] = useState(0);
  const accentColor = isSecret ? "#FF007A" : "#CCFF00";

  const messages = [
    { text: "RETRIEVING DATA", threshold: 0 },
    { text: "LOCATING SHREDS", threshold: 20 },
    { text: "ASSEMBLING PACKETS", threshold: 35 },
    { text: "DOWNLOADING FILE", threshold: 60 },
    { text: "FINALIZING", threshold: 85 },
  ];

  const protectedMessages = [
    { text: "RETRIEVING DATA", threshold: 0 },
    { text: "LOCATING SHREDS", threshold: 20 },
    { text: "ASSEMBLING PACKETS", threshold: 35 },
    { text: "DOWNLOADING FILE", threshold: 60 },
    { text: "DECRYPTING PAYLOAD", threshold: 75 },
    { text: "FINALIZING", threshold: 95 },
  ];

  const longDocMessages = [
    { text: "LARGE PAYLOAD DETECTED", threshold: 40 },
    { text: "THIS MAY TAKE A MOMENT", threshold: 60 },
    { text: "PROCESSING COMPLEX DATA", threshold: 75 },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime]);

  useEffect(() => {
    if (externalProgress !== undefined) {
      setProgress(externalProgress);
      return;
    }
    
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) return prev;
        const increment = Math.random() * 3 + 1;
        return Math.min(prev + increment, 95);
      });
    }, 300);

    return () => clearInterval(progressInterval);
  }, [externalProgress]);

  useEffect(() => {
    const isLongDoc = elapsedTime > 5;
    const messageSet = isLongDoc ? longDocMessages : (isProtected ? protectedMessages : messages);
    
    const currentMessage = messageSet
      .slice()
      .reverse()
      .find((m) => progress >= m.threshold);
    
    if (currentMessage) {
      setMessage(currentMessage.text);
    }
  }, [progress, elapsedTime, isProtected]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] sm:h-[90vh] gap-1 px-4 overflow-hidden">
      <DataInterceptor isSecret={isSecret} />
      
      <div className="w-full max-w-md">
        <ProgressBar progress={Math.floor(progress)} />
        
        <div className="mt-4 font-mono text-xs sm:text-sm text-center" style={{ color: accentColor }}>
          <p className="font-bold tracking-wider">&gt; {message}</p>
          {elapsedTime > 5 && (
            <p className="text-[10px] sm:text-xs mt-2 opacity-50">ELAPSED: {elapsedTime}s</p>
          )}
        </div>
      </div>
    </div>
  );
}