import { UploadType } from "../../generated/prisma/enums";

export function detectFileType(filename: string, mimeType: string): UploadType {
    const ext = filename.split('.').pop()?.toLowerCase() || '';
    
    // PDF
    if (ext === 'pdf' || mimeType === 'application/pdf') {
        return UploadType.PDF_DOCUMENT;
    }
    
    // Images - Raster
    if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp'].includes(ext) || 
        mimeType.startsWith('image/') && ext !== 'svg') {
        return UploadType.IMAGE_RASTER;
    }
    
    // Images - Vector
    if (ext === 'svg' || mimeType === 'image/svg+xml') {
        return UploadType.IMAGE_VECTOR;
    }
    
    // Audio
    if (['mp3', 'wav', 'm4a', 'aac', 'ogg', 'flac'].includes(ext) || 
        mimeType.startsWith('audio/')) {
        return UploadType.AUDIO_PAYLOAD;
    }
    
    // Video
    if (['mp4', 'webm', 'avi', 'mov', 'mkv'].includes(ext) || 
        mimeType.startsWith('video/')) {
        return UploadType.VIDEO_CLIP;
    }
    
    // Markdown
    if (['md', 'mdx'].includes(ext) || mimeType === 'text/markdown') {
        return UploadType.MARKDOWN;
    }
    
    // Data Structures
    if (['json', 'csv', 'xml'].includes(ext)) {
        return UploadType.DATA_STRUCTURE;
    }
    
    // Config Files
    if (['yaml', 'yml', 'toml', 'env', 'conf', 'config', 'ini'].includes(ext)) {
        return UploadType.CONFIG_FILE;
    }
    
    // Source Code
    if (['py', 'js', 'ts', 'tsx', 'jsx', 'java', 'c', 'cpp', 'h', 'hpp', 
         'cs', 'go', 'rs', 'rb', 'php', 'swift', 'kt', 'scala', 'sh', 'bash'].includes(ext)) {
        return UploadType.SOURCE_CODE;
    }
    
    // SQL
    if (ext === 'sql') {
        return UploadType.DATABASE_SQL;
    }
    
    // Archives
    if (['zip', 'rar', 'tar', 'gz', '7z', 'bz2', 'xz'].includes(ext)) {
        return UploadType.ARCHIVED_BLOB;
    }
    
    // Executables
    if (['exe', 'bin', 'dmg', 'app', 'deb', 'rpm'].includes(ext)) {
        return UploadType.EXECUTABLE;
    }
    
    // Text Files
    if (ext === 'txt' || mimeType === 'text/plain') {
        return UploadType.TEXT_FILE;
    }
    
    // Default
    return UploadType.UNKNOWN_BINARY;
}
