"use client";

import '@vidstack/react/player/styles/base.css';
import '@vidstack/react/player/styles/default/theme.css';
import '@vidstack/react/player/styles/default/layouts/audio.css';
import '@vidstack/react/player/styles/default/layouts/video.css';

import { MediaPlayer, MediaProvider } from "@vidstack/react";
import { 
  DefaultVideoLayout, 
  DefaultAudioLayout, 
  defaultLayoutIcons 
} from "@vidstack/react/player/layouts/default";

interface AudioVideoPlayerProps {
  src: string; // Decrypted Blob URL
  type: 'AUDIO' | 'VIDEO';
  filename?: string;
}

export default function AudioVideoPlayer({ src, type, filename }: AudioVideoPlayerProps) {

  
  const getMimeType = () => {
    const ext = filename?.split('.').pop()?.toLowerCase();
    
    // 1. Explicitly type the map to satisfy Vidstack's strict requirements
    const mimeMap: Record<string, string> = {
      'mp4': 'video/mp4',
      'webm': 'video/webm',
      'mp3': 'audio/mpeg',
      'wav': 'audio/wav',
      'm4a': 'audio/mp4',
      'ogg': 'audio/ogg',
    };

    const detected = mimeMap[ext || ''] || (type === 'VIDEO' ? 'video/mp4' : 'audio/mpeg');
    
    // 2. Cast the string to 'any' to bypass the strict Union check
    return detected as any;
  };

  const mimeType = getMimeType();

  return (
    <div className="w-full border border-zinc-800 rounded-xl overflow-hidden bg-zinc-950">
      <MediaPlayer
        // Pass as an object to satisfy Vidstack's loader for Blobs
        src={{ src, type: mimeType }}
        viewType={type === 'VIDEO' ? 'video' : 'audio'}
        title={filename}
        playsInline
        crossOrigin
        // Use a key to force a clean player instance when the file changes
        key={src} 
      >
        <MediaProvider />
        
        {/* Render the correct layout based on type */}
        {type === 'VIDEO' ? (
          <DefaultVideoLayout icons={defaultLayoutIcons} />
        ) : (
          <DefaultAudioLayout icons={defaultLayoutIcons} />
        )}
      </MediaPlayer>
    </div>
  );
}