"use client";

import Zoom from 'react-medium-image-zoom';
import 'react-medium-image-zoom/dist/styles.css';
import { ImageIcon, FileCode } from 'lucide-react';

interface ImagePreviewProps {
  src: string;      // The decrypted Blob URL or S3 URL
  filename: string;
  type: 'IMAGE_RASTER' | 'IMAGE_VECTOR';
}

export const ImagePreview = ({ src, filename, type }: ImagePreviewProps) => {
  const isSvg = type === 'IMAGE_VECTOR' || filename.endsWith('.svg');

  return (
    <div className="w-full border border-zinc-800 rounded-xl bg-zinc-950 overflow-hidden">
      {/* Header Info */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800 bg-zinc-900/50">
        <div className="flex items-center gap-2">
          {isSvg ? <FileCode className="w-4 h-4 text-orange-400" /> : <ImageIcon className="w-4 h-4 text-blue-400" />}
          <span className="text-xs font-mono text-zinc-400">{filename}</span>
        </div>
      </div>

      {/* Image Display */}
      <div className="flex items-center justify-center p-8 bg-[url('/grid.svg')] bg-center bg-repeat min-h-[300px]">
        <Zoom>
          {isSvg ? (
            /* For SVGs, we use an <img> tag pointing to the URL */
            <img
              src={src}
              alt={filename}
              className="max-h-[500px] w-auto cursor-zoom-in"
            />
          ) : (
            /* For PNG/WebP, standard img works perfectly */
            <img
              src={src}
              alt={filename}
              className="max-h-[500px] w-auto rounded shadow-2xl cursor-zoom-in border border-zinc-800"
            />
          )}
        </Zoom>
      </div>
      
      <div className="px-4 py-2 bg-zinc-900/20 text-[10px] text-zinc-500 font-mono text-center">
        CLICK TO MAGNIFY
      </div>
    </div>
  );
};