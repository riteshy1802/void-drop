import '@vidstack/react/player/styles/base.css';
import '@vidstack/react/player/styles/default/theme.css';
import '@vidstack/react/player/styles/default/layouts/video.css';

import {
  MediaPlayer,
  MediaProvider,
} from "@vidstack/react";

import {
  DefaultVideoLayout,
  defaultLayoutIcons
} from "@vidstack/react/player/layouts/default";

interface AudioVideoPlayerProps {
  src: string;
  type: 'AUDIO' | 'VIDEO';
  filename?: string;
}

export default function AudioVideoPlayer({ src, type, filename }: AudioVideoPlayerProps) {
  console.log('=== AudioVideoPlayer RENDER ===');
  console.log('src:', src);
  console.log('type:', type);
  console.log('filename:', filename);
  
  // Detect MIME type from filename
  const getMimeType = () => {
    if (!filename) return type === 'VIDEO' ? 'video/mp4' as const : 'audio/mpeg' as const;
    const ext = filename.split('.').pop()?.toLowerCase();
    const mimeMap = {
      'mp4': 'video/mp4' as const,
      'webm': 'video/webm' as const,
      'mp3': 'audio/mpeg' as const,
      'wav': 'audio/mpeg' as const,
      'm4a': 'audio/mpeg' as const,
    };
    return ext && mimeMap[ext as keyof typeof mimeMap] ? mimeMap[ext as keyof typeof mimeMap] : (type === 'VIDEO' ? 'video/mp4' as const : 'audio/mpeg' as const);
  };

  const mimeType = getMimeType();
  console.log('Detected MIME type:', mimeType);
  console.log('MediaPlayer src object:', { src, type: mimeType });

  return (
    <div className="w-full border border-zinc-800 rounded-xl overflow-hidden bg-zinc-950">
      <MediaPlayer
        src={{ src, type: mimeType }}
        viewType={type === 'VIDEO' ? 'video' : 'audio'}
        title={filename || 'Media'}
        playsInline
        crossOrigin
        streamType="on-demand"
        load="visible"
      >
        <MediaProvider />
        <DefaultVideoLayout icons={defaultLayoutIcons} noScrubGesture />
      </MediaPlayer>
    </div>
  );
}