"use client"
import { useState, useEffect } from "react";
import { Download, Loader2, FileText, Calendar, HardDrive, Copy, Check } from "lucide-react";
import { useAppSelector } from "@/store/hooks";
import { CodePreview } from "@/components/preview/Code";
import { PDFPreview } from "@/components/preview/PDF";
import { ImagePreview } from "@/components/preview/ImagePreview";
import AudioVideoPlayer from "@/components/preview/AudioVideo";
import { JSONViewer } from "@/components/preview/JSON";
import { MarkdownPreview } from "@/components/preview/Markdown";
import { CSVPreview } from "@/components/preview/CSV";
import { DefaultCard } from "@/components/preview/DefaultCard";
import toast from 'react-hot-toast';
import { decryptFile } from "@/lib/password-encrypt-decrypt";

interface PayloadData {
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
}

interface PayloadViewerProps {
  payload: PayloadData;
  password?: string;
}

export function PayloadViewer({ payload, password }: PayloadViewerProps) {
  const [downloading, setDownloading] = useState(false);
  const [copying, setCopying] = useState(false);
  const [content, setContent] = useState<string | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const isSecret = useAppSelector((state) => state.privacy.isSecret);

  const getCloudFrontUrl = (s3Key: string) => {
    return `/get-file/${s3Key}`;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  useEffect(() => {
    const fetchContent = async () => {
      try {
        // console.log('=== FETCH CONTENT START ===');
        // console.log('Password received:', password);
        // console.log('Password length:', password?.length);
        // console.log('isSecret:', isSecret);
        
        const fileUrl = getCloudFrontUrl(payload.s3_key);
        if (!fileUrl) return;
        
        const response = await fetch(fileUrl);
        let blob = await response.blob();
        
        // console.log('Fetched blob:', { size: blob.size, type: blob.type });
        
        // Decrypt if password is provided
        if (isSecret && password) {
          try {
            // console.log('Starting decryption...');
            blob = await decryptFile(blob, password);
            // console.log('Decryption successful, new blob size:', blob.size);
            
            // Detect MIME type from filename if payload.mime_type is generic
            let mimeType = payload.mime_type;
            if (mimeType === 'application/octet-stream' || !mimeType) {
              const ext = payload.name.split('.').pop()?.toLowerCase();
              const mimeMap: Record<string, string> = {
                'pdf': 'application/pdf',
                'png': 'image/png',
                'jpg': 'image/jpeg',
                'jpeg': 'image/jpeg',
                'gif': 'image/gif',
                'webp': 'image/webp',
                'svg': 'image/svg+xml',
                'mp4': 'video/mp4',
                'webm': 'video/webm',
                'mp3': 'audio/mpeg',
                'wav': 'audio/wav',
                'm4a': 'audio/mp4',
              };
              mimeType = ext ? (mimeMap[ext] || mimeType) : mimeType;
            }
            
            // Recreate blob with correct MIME type after decryption
            blob = new Blob([blob], { type: mimeType });
            // console.log('Blob recreated with MIME type:', mimeType);
          } catch (decryptError) {
            // console.error('Decryption error:', decryptError);
            toast.error('Failed to decrypt file');
            return;
          }
        } else {
          // console.log('Skipping decryption - isSecret:', isSecret, 'password:', !!password);
        }
        
        const url = URL.createObjectURL(blob);
        setBlobUrl(url);
        // console.log('Blob URL created for type:', payload.type);

        if (needsTextContent(payload.type)) {
          const text = await blob.text();
          setContent(text);
        }
      } catch (error) {
        // console.error('Failed to fetch content:', error);
        toast.error('Failed to load content');
      }
    };

    if (password !== undefined) {
      fetchContent();
    }

    return () => {
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [payload.s3_key, password, isSecret, payload.mime_type, payload.type, payload.name]);

  const needsTextContent = (type: string) => {
    return [
      'RAW_TEXT',
      'TEXT_FILE',
      'SOURCE_CODE',
      'MARKDOWN',
      'DATA_STRUCTURE',
      'CONFIG_FILE',
      'DATABASE_SQL'
    ].includes(type);
  };

  const isDefaultCard = () => {
    const fileType = payload.type;
    return ['ARCHIVED_BLOB', 'EXECUTABLE', 'UNKNOWN_BINARY'].includes(fileType) || 
           (!fileType && !['pdf', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'mp4', 'webm', 'mp3', 'wav', 'm4a', 'json', 'csv', 'xml', 'md', 'mdx', 'yaml', 'yml', 'toml', 'env', 'conf', 'txt', 'py', 'js', 'ts', 'tsx', 'jsx', 'java', 'sh', 'rs', 'sql'].includes(payload.name.split('.').pop()?.toLowerCase() || ''));
  };

  const canCopy = () => {
    // Exclude CSV from copyable content
    if (payload.name.endsWith('.csv')) return false;
    
    return [
      'RAW_TEXT',
      'TEXT_FILE',
      'SOURCE_CODE',
      'MARKDOWN',
      'DATA_STRUCTURE',
      'CONFIG_FILE',
      'DATABASE_SQL'
    ].includes(payload.type);
  };

  const handleCopy = async () => {
    if (!content) return;
    setCopying(true);
    try {
      await navigator.clipboard.writeText(content);
      setCopying(false);
      toast.success('COPIED TO CLIPBOARD', {
        icon: <Check />,
        style: {
          boxShadow: isSecret ? '4px 4px 0px #FF007A' : '4px 4px 0px #CCFF00',
        },
      });
    } catch (error) {
      setCopying(false);
      toast.error('Failed to copy');
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const fileUrl = getCloudFrontUrl(payload.s3_key);
      if (!fileUrl) return;
      
      const response = await fetch(fileUrl);
      let blob = await response.blob();
      
      // Decrypt if password is provided
      if (isSecret && password) {
        blob = await decryptFile(blob, password);
        
        // Detect MIME type from filename
        let mimeType = payload.mime_type;
        if (mimeType === 'application/octet-stream' || !mimeType) {
          const ext = payload.name.split('.').pop()?.toLowerCase();
          const mimeMap: Record<string, string> = {
            'pdf': 'application/pdf',
            'png': 'image/png',
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'gif': 'image/gif',
            'webp': 'image/webp',
            'svg': 'image/svg+xml',
            'mp4': 'video/mp4',
            'webm': 'video/webm',
            'mp3': 'audio/mpeg',
            'wav': 'audio/wav',
            'm4a': 'audio/mp4',
          };
          mimeType = ext ? (mimeMap[ext] || mimeType) : mimeType;
        }
        
        // Recreate blob with correct MIME type after decryption
        blob = new Blob([blob], { type: mimeType });
      }
      
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = payload.name;
      link.click();
      URL.revokeObjectURL(url);
      
      toast.success('DOWNLOAD COMPLETE', {
        icon: <Check />,
        style: {
          boxShadow: isSecret ? '4px 4px 0px #FF007A' : '4px 4px 0px #CCFF00',
        },
      });
    } catch (error) {
      console.error('Download failed:', error);
      toast.error('Download failed');
    } finally {
      setDownloading(false);
    }
  };

  const renderPreview = () => {
    if (!blobUrl && !content) {
      return (
        <div className="flex flex-col items-center justify-center h-64 gap-4">
          <Loader2 className="animate-spin text-lime" size={48} />
          <p className="font-mono text-sm text-zinc-400">GENERATING PREVIEW...</p>
        </div>
      );
    }

    // console.log('=== RENDER PREVIEW ===');
    // console.log('payload.type:', payload.type);
    // console.log('blobUrl:', blobUrl);

    // Detect type from filename if needed
    let fileType = payload.type;
    if (fileType === 'UNKNOWN_BINARY' || !fileType) {
      const ext = payload.name.split('.').pop()?.toLowerCase();
      const typeMap: Record<string, string> = {
        'pdf': 'PDF_DOCUMENT',
        'png': 'IMAGE_RASTER',
        'jpg': 'IMAGE_RASTER',
        'jpeg': 'IMAGE_RASTER',
        'gif': 'IMAGE_RASTER',
        'webp': 'IMAGE_RASTER',
        'svg': 'IMAGE_VECTOR',
        'mp4': 'VIDEO_CLIP',
        'webm': 'VIDEO_CLIP',
        'mp3': 'AUDIO_PAYLOAD',
        'wav': 'AUDIO_PAYLOAD',
        'm4a': 'AUDIO_PAYLOAD',
        'json': 'DATA_STRUCTURE',
        'csv': 'DATA_STRUCTURE',
        'xml': 'DATA_STRUCTURE',
        'md': 'MARKDOWN',
        'mdx': 'MARKDOWN',
        'yaml': 'CONFIG_FILE',
        'yml': 'CONFIG_FILE',
        'toml': 'CONFIG_FILE',
        'env': 'CONFIG_FILE',
        'conf': 'CONFIG_FILE',
        'txt': 'TEXT_FILE',
        'py': 'SOURCE_CODE',
        'js': 'SOURCE_CODE',
        'ts': 'SOURCE_CODE',
        'tsx': 'SOURCE_CODE',
        'jsx': 'SOURCE_CODE',
        'java': 'SOURCE_CODE',
        'sh': 'SOURCE_CODE',
        'rs': 'SOURCE_CODE',
        'sql': 'DATABASE_SQL',
        'zip': 'ARCHIVED_BLOB',
        'rar': 'ARCHIVED_BLOB',
        'tar': 'ARCHIVED_BLOB',
        'gz': 'ARCHIVED_BLOB',
        '7z': 'ARCHIVED_BLOB',
      };
      fileType = ext ? (typeMap[ext] || fileType) : fileType;
      // console.log('Detected file type from extension:', fileType);
    }

    // console.log('Final fileType for switch:', fileType);

    switch (fileType) {
      case 'RAW_TEXT':
      case 'TEXT_FILE':
      case 'SOURCE_CODE':
        if (!content) {
          return (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
              <Loader2 className="animate-spin text-lime" size={48} />
              <p className="font-mono text-sm text-zinc-400">LOADING CONTENT...</p>
            </div>
          );
        }
        return <CodePreview filename={payload.name} code={content} />;
      
      case 'PDF_DOCUMENT':
        return blobUrl ? <PDFPreview fileUrl={blobUrl} /> : null;
      
      case 'IMAGE_RASTER':
      case 'IMAGE_VECTOR':
        return blobUrl ? <ImagePreview src={blobUrl} filename={payload.name} type={fileType as any} /> : null;
      
      case 'AUDIO_PAYLOAD':
        // console.log('=== AUDIO RENDERING ===');
        // console.log('blobUrl:', blobUrl);
        // console.log('filename:', payload.name);
        if (!blobUrl) {
          // console.log('No blobUrl available for audio');
          return (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
              <Loader2 className="animate-spin text-lime" size={48} />
              <p className="font-mono text-sm text-zinc-400">LOADING AUDIO...</p>
            </div>
          );
        }
        // console.log('Rendering AudioVideoPlayer for AUDIO');
        return <AudioVideoPlayer src={blobUrl} type="AUDIO" filename={payload.name} />;
      
      case 'VIDEO_CLIP':
        // console.log('Rendering AudioVideoPlayer for VIDEO');
        return blobUrl ? <AudioVideoPlayer src={blobUrl} type="VIDEO" filename={payload.name} /> : null;
      
      case 'DATA_STRUCTURE':
        if (!content) {
          return (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
              <Loader2 className="animate-spin text-lime" size={48} />
              <p className="font-mono text-sm text-zinc-400">PARSING DATA...</p>
            </div>
          );
        }
        if (payload.name.endsWith('.json')) {
          try {
            const jsonData = JSON.parse(content);
            let limitedData = jsonData;
            let isLimited = false;
            let totalCount = 0;
            
            // console.log('JSON Data Type:', Array.isArray(jsonData) ? 'Array' : typeof jsonData);
            // console.log('JSON Data:', jsonData);
            
            // Limit arrays to first 20 items
            if (Array.isArray(jsonData)) {
              totalCount = jsonData.length;
              if (jsonData.length > 20) {
                limitedData = jsonData.slice(0, 20);
                isLimited = true;
                // console.log('Limited array from', totalCount, 'to 20 items');
              }
            } else if (typeof jsonData === 'object' && jsonData !== null) {
              // For objects, limit the number of keys
              const keys = Object.keys(jsonData);
              totalCount = keys.length;
              if (keys.length > 20) {
                const limitedKeys = keys.slice(0, 20);
                limitedData = {};
                limitedKeys.forEach(key => {
                  limitedData[key] = jsonData[key];
                });
                isLimited = true;
                // console.log('Limited object from', totalCount, 'to 20 keys');
              }
            }
            
            return (
              <>
                <JSONViewer data={limitedData} filename={payload.name} />
                {isLimited && (
                  <div className="px-4 py-3 bg-zinc-900/30 border-t border-zinc-800 flex items-center justify-center gap-2 mt-0 -mx-3 lg:-mx-6">
                    <svg className="w-4 h-4 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <p className="text-xs font-mono text-zinc-400">
                      Showing {Array.isArray(jsonData) ? 'first' : 'first'} 20 of {totalCount} {Array.isArray(jsonData) ? 'records' : 'properties'}. Download to view all data.
                    </p>
                  </div>
                )}
              </>
            );
          } catch (error) {
            console.error('JSON Parse Error:', error);
            toast.error('Invalid JSON format');
            return (
              <div className="flex flex-col items-center justify-center gap-4">
                <DefaultCard src={blobUrl || ''} filename={payload.name} />
                <p className="font-mono text-sm text-red-400 mt-4">INVALID JSON FORMAT - CANNOT PREVIEW</p>
              </div>
            );
          }
        }
        if (payload.name.endsWith('.csv')) {
          return <CSVPreview content={content} filename={payload.name} />;
        }
        return <CodePreview filename={payload.name} code={content} />;
      
      case 'CONFIG_FILE':
      case 'DATABASE_SQL':
        if (!content) {
          return (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
              <Loader2 className="animate-spin text-lime" size={48} />
              <p className="font-mono text-sm text-zinc-400">LOADING CONTENT...</p>
            </div>
          );
        }
        return <CodePreview filename={payload.name} code={content} />;
      
      case 'MARKDOWN':
        if (!content) {
          return (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
              <Loader2 className="animate-spin text-lime" size={48} />
              <p className="font-mono text-sm text-zinc-400">RENDERING MARKDOWN...</p>
            </div>
          );
        }
        return <MarkdownPreview content={content} />;
      
      case 'ARCHIVED_BLOB':
      case 'EXECUTABLE':
      case 'UNKNOWN_BINARY':
      default:
        return (
          <div className="flex flex-col items-center justify-center gap-4">
            <DefaultCard src={blobUrl || ''} filename={payload.name} />
            <p className="font-mono text-sm text-zinc-400 mt-4">NO PREVIEW AVAILABLE</p>
          </div>
        );
    }
  };

  // const maxHeight = ['PDF', 'IMAGE_RASTER', 'IMAGE_VECTOR'].includes(payload.type) ? 'max-h-none' : 'max-h-[110vh]';

  return (
    <>
      <div className={`brutalist-card !bg-black flex flex-col !p-3 sm:!p-3 lg:!p-6 w-full ${isSecret ? '!shadow-[4px_4px_0px_0px_#FF007A] sm:!shadow-[8px_8px_0px_0px_#FF007A]' : '!shadow-[4px_4px_0px_0px_#CCFF00] sm:!shadow-[8px_8px_0px_0px_#CCFF00]'}`}>
        <div className="flex items-center justify-between mb-3 sm:mb-4 border-b sm:border-b-2 border-white/10 pb-3 sm:pb-4 flex-wrap gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <FileText className="text-lime flex-shrink-0" size={20} />
            <div className="flex flex-col min-w-0">
              <h2 className="syne font-bold text-sm sm:text-lg lg:text-2xl uppercase tracking-tight break-all">{payload.name}</h2>
              <div className="flex gap-2 sm:gap-4 text-[10px] sm:text-xs text-zinc-500 mt-1 flex-wrap">
                <span className="flex items-center gap-1"><HardDrive size={10} className="sm:w-3 sm:h-3" />{formatFileSize(payload.size)}</span>
                <span className="flex items-center gap-1"><Calendar size={10} className="sm:w-3 sm:h-3" />{formatDate(payload.created_at)}</span>
                <span className="uppercase text-[10px] sm:text-xs">{(() => {
                  let mimeType = payload.mime_type;
                  if (mimeType === 'application/octet-stream' || !mimeType) {
                    const ext = payload.name.split('.').pop()?.toLowerCase();
                    const mimeMap: Record<string, string> = {
                      'pdf': 'application/pdf',
                      'png': 'image/png',
                      'jpg': 'image/jpeg',
                      'jpeg': 'image/jpeg',
                      'gif': 'image/gif',
                      'webp': 'image/webp',
                      'svg': 'image/svg+xml',
                      'mp4': 'video/mp4',
                      'webm': 'video/webm',
                      'mp3': 'audio/mpeg',
                      'wav': 'audio/wav',
                      'm4a': 'audio/mp4',
                    };
                    mimeType = ext ? (mimeMap[ext] || mimeType) : mimeType;
                  }
                  return mimeType;
                })()}</span>
              </div>
            </div>
          </div>
          <div className="hidden lg:flex gap-2">
            {canCopy() && (
              <button 
                onClick={handleCopy}
                disabled={copying || !content}
                className={`bg-white text-black text-[10px] sm:text-xs font-bold px-2 sm:px-3 lg:px-4 py-1 sm:py-1.5 lg:py-2 hover:bg-lime transition-all flex items-center gap-1 sm:gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {copying ? <Loader2 size={12} className="animate-spin sm:w-3.5 sm:h-3.5" /> : <Copy size={12} className="sm:w-3.5 sm:h-3.5" />}
                {copying ? "COPYING..." : "COPY"}
              </button>
            )}
            {!isDefaultCard() && (
              <button 
                onClick={handleDownload}
                disabled={downloading}
                className={`bg-white text-black text-[10px] sm:text-xs font-bold px-2 sm:px-3 lg:px-4 py-1 sm:py-1.5 lg:py-2 hover:bg-lime transition-all flex items-center gap-1 sm:gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {downloading ? <Loader2 size={12} className="animate-spin sm:w-3.5 sm:h-3.5" /> : <Download size={12} className="sm:w-3.5 sm:h-3.5" />}
                {downloading ? "DOWNLOADING..." : "DOWNLOAD"}
              </button>
            )}
          </div>
        </div>

        <div style={{ overflow: 'visible' }} className="flex-grow">
          {renderPreview()}
        </div>
      </div>

      <div className="lg:hidden mt-3 sm:mt-4 flex flex-col gap-2 sm:gap-3">
        {canCopy() && (
          <button 
            onClick={handleCopy}
            disabled={copying || !content}
            className={`w-full bg-white text-black text-xs sm:text-sm font-bold px-3 sm:px-4 py-2 sm:py-3 hover:bg-lime transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${isSecret ? 'shadow-[3px_3px_0px_0px_#FF007A] sm:shadow-[4px_4px_0px_0px_#FF007A]' : 'shadow-[3px_3px_0px_0px_#CCFF00] sm:shadow-[4px_4px_0px_0px_#CCFF00]'}`}
          >
            {copying ? <Loader2 size={14} className="animate-spin sm:w-4 sm:h-4" /> : <Copy size={14} className="sm:w-4 sm:h-4" />}
            {copying ? "COPYING..." : "COPY"}
          </button>
        )}
        {!isDefaultCard() && (
          <button 
            onClick={handleDownload}
            disabled={downloading}
            className={`w-full bg-white text-black text-xs sm:text-sm font-bold px-3 sm:px-4 py-2 sm:py-3 hover:bg-lime transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${isSecret ? 'shadow-[3px_3px_0px_0px_#FF007A] sm:shadow-[4px_4px_0px_0px_#FF007A]' : 'shadow-[3px_3px_0px_0px_#CCFF00] sm:shadow-[4px_4px_0px_0px_#CCFF00]'}`}
          >
            {downloading ? <Loader2 size={14} className="animate-spin sm:w-4 sm:h-4" /> : <Download size={14} className="sm:w-4 sm:h-4" />}
            {downloading ? "DOWNLOADING..." : "DOWNLOAD"}
          </button>
        )}
      </div>
    </>
  );
}