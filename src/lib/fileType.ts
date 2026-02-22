import { UploadType } from "../../generated/prisma/enums";

/**
 * Determines the granular UploadType based on file metadata
 * @param file 
 */
export const determineUploadType = (file: File): UploadType => {
    
    const filename = file.name.toLowerCase();
    const mime = file.type.toLowerCase();
    const ext = filename.split('.').pop() || "";

    // --- RAW TEXT (from textarea) ---
    if (filename === 'raw-text.txt') return UploadType.RAW_TEXT;

    // --- 1. MEDIA ---
    if (mime.startsWith('image/')) {
        return ext === 'svg' ? UploadType.IMAGE_VECTOR : UploadType.IMAGE_RASTER;
    }
    if (mime.startsWith('audio/')) return UploadType.AUDIO_PAYLOAD;
    if (mime.startsWith('video/')) return UploadType.VIDEO_CLIP;
    if (mime === 'application/pdf' || ext === 'pdf') return UploadType.PDF_DOCUMENT;

    // --- 2. TEXT & CODE ---
    const sourceExtensions = ['js', 'ts', 'tsx', 'jsx', 'py', 'java', 'c', 'cpp', 'rs', 'go', 'php', 'sh', 'rb'];
    if (sourceExtensions.includes(ext)) return UploadType.SOURCE_CODE;
    
    if (ext === 'md' || ext === 'mdx') return UploadType.MARKDOWN;
    if (ext === 'txt' || mime === 'text/plain') return UploadType.TEXT_FILE;

    // --- 3. DATA & CONFIG ---
    if (['json', 'csv', 'xml', 'xlsx'].includes(ext)) return UploadType.DATA_STRUCTURE;
    if (['yaml', 'yml', 'toml', 'env', 'conf', 'ini'].includes(ext)) return UploadType.CONFIG_FILE;

    // --- 4. SYSTEM & COMPRESSED ---
    if (['zip', 'rar', '7z', 'tar', 'gz', 'bz2'].includes(ext)) return UploadType.ARCHIVED_BLOB;
    if (['sql'].includes(ext)) return UploadType.DATABASE_SQL;
    if (['exe', 'bin', 'dmg', 'iso', 'deb', 'msi'].includes(ext)) return UploadType.EXECUTABLE;

    // --- 5. FALLBACK ---
    return UploadType.UNKNOWN_BINARY;
};