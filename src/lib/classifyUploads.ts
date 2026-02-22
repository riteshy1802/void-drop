enum UploadFileType {
    RAW_TEXT = "RAW_TEXT",
    TEXT_FILE = "TEXT_FILE",
    SOURCE_CODE = "SOURCE_CODE",
    MARKDOWN = "MARKDOWN",
    DATA_STRUCTURE = "DATA_STRUCTURE",
    CONFIG_FILE = "CONFIG_FILE",
    IMAGE_RASTER = "IMAGE_RASTER",
    IMAGE_VECTOR = "IMAGE_VECTOR",
    PDF_DOCUMENT = "PDF_DOCUMENT",
    AUDIO_PAYLOAD = "AUDIO_PAYLOAD",
    VIDEO_CLIP = "VIDEO_CLIP",
    ARCHIVED_BLOB = "ARCHIVED_BLOB",
    EXECUTABLE = "EXECUTABLE",
    DATABASE_SQL = "DATABASE_SQL",
    UNKNOWN_BINARY = "UNKNOWN_BINARY"
}

interface FileMetadata {
    type: UploadFileType;
    name: string;
    size: number;
    mime_type: string;
}
/**
 * Classifies a File or Blob into the UploadType schema.
 * @param file The Blob or File object from an input or drop event.
 */
export function classifyUpload(file: File | Blob): FileMetadata {
    const fileName = (file as File).name || "void_file_name";
    const extension = fileName.split('.').pop()?.toLowerCase() || "";
    const mime = file.type.toLowerCase();
    const size = file.size;

    // 1. Direct MIME type matching (The most reliable for media)
    if (mime.startsWith('image/')) {
        return { name: fileName, size, mime_type: mime, type: mime.includes('svg') ? UploadFileType.IMAGE_VECTOR : UploadFileType.IMAGE_RASTER };
    }
    if (mime.startsWith('audio/')) {
        return { name: fileName, size, mime_type: mime, type: UploadFileType.AUDIO_PAYLOAD };
    }
    if (mime.startsWith('video/')) {
        return { name: fileName, size, mime_type: mime, type: UploadFileType.VIDEO_CLIP };
    }
    if (mime === 'application/pdf') {
        return { name: fileName, size, mime_type: mime, type: UploadFileType.PDF_DOCUMENT };
    }

    // 2. Extension-based matching (Crucial for code and config)
    const extensionMap: Record<string, UploadFileType> = {
        // Source Code
        'js': UploadFileType.SOURCE_CODE, 'ts': UploadFileType.SOURCE_CODE, 'py': UploadFileType.SOURCE_CODE,
        'java': UploadFileType.SOURCE_CODE, 'cpp': UploadFileType.SOURCE_CODE, 'c': UploadFileType.SOURCE_CODE,
        'rs': UploadFileType.SOURCE_CODE, 'go': UploadFileType.SOURCE_CODE, 'sh': UploadFileType.SOURCE_CODE,
        'php': UploadFileType.SOURCE_CODE, 'rb': UploadFileType.SOURCE_CODE,
        
        // Markdown
        'md': UploadFileType.MARKDOWN, 'mdx': UploadFileType.MARKDOWN,

        // Data & Config
        'json': UploadFileType.DATA_STRUCTURE, 'csv': UploadFileType.DATA_STRUCTURE, 'xml': UploadFileType.DATA_STRUCTURE,
        'yaml': UploadFileType.CONFIG_FILE, 'yml': UploadFileType.CONFIG_FILE, 'toml': UploadFileType.CONFIG_FILE,
        'env': UploadFileType.CONFIG_FILE, 'conf': UploadFileType.CONFIG_FILE,

        // SQL
        'sql': UploadFileType.DATABASE_SQL,

        // Archives
        'zip': UploadFileType.ARCHIVED_BLOB, 'rar': UploadFileType.ARCHIVED_BLOB, '7z': UploadFileType.ARCHIVED_BLOB,
        'gz': UploadFileType.ARCHIVED_BLOB, 'tar': UploadFileType.ARCHIVED_BLOB,

        // Executables
        'exe': UploadFileType.EXECUTABLE, 'bin': UploadFileType.EXECUTABLE, 'dmg': UploadFileType.EXECUTABLE,
        
        // Text
        'txt': UploadFileType.TEXT_FILE
    };

    if (extensionMap[extension]) {
        return { name: fileName, size, mime_type: mime, type: extensionMap[extension] };
    }

    // 3. Fallbacks
    // If it's a generic text/plain but no extension matched
    if (mime === 'text/plain') {
        return { name: fileName, size, mime_type: mime, type: UploadFileType.TEXT_FILE };
    }

    // If no name is present (often the case with raw Blobs from textareas)
    if (!(file as File).name && mime === "") {
        return { name: fileName, size, mime_type: "text/plain", type: UploadFileType.RAW_TEXT };
    }

    return { 
        name: fileName, 
        size, 
        mime_type: mime || "application/octet-stream", 
        type: UploadFileType.UNKNOWN_BINARY 
    };
}