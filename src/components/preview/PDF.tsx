"use client";

import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';

const PDFViewerComponent = dynamic(
  () => import('./PDFViewerComponent'),
  { 
    ssr: false,
    loading: () => (
      <div className="h-[900px] w-full border border-zinc-800 rounded-xl overflow-hidden bg-zinc-950 flex items-center justify-center">
        <Loader2 className="animate-spin text-lime" size={48} />
      </div>
    )
  }
);

export const PDFPreview = ({ fileUrl }: { fileUrl: string }) => {
  return <PDFViewerComponent fileUrl={fileUrl} />;
};