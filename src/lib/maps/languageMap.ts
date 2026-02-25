export const LANGUAGE_MAP: Record<string, string> = {
    // --- WEB & UI ---
    "js": "javascript",
    "jsx": "jsx",
    "ts": "typescript",
    "tsx": "tsx",
    "html": "markup",
    "htm": "markup",
    "css": "css",
    "scss": "scss",
    "sass": "sass",
    "less": "less",
    "vue": "markup",
    "svelte": "markup",
  
    // --- SYSTEMS & BACKEND ---
    "py": "python",
    "pyw": "python",
    "rb": "ruby",
    "java": "java",
    "jar": "java",
    "c": "c",
    "h": "c",
    "cpp": "cpp",
    "hpp": "cpp",
    "cc": "cpp",
    "cs": "csharp",
    "go": "go",
    "rs": "rust",
    "php": "php",
    "scala": "scala",
    "kt": "kotlin",
    "kts": "kotlin",
    "dart": "dart",
    "swift": "swift",
    "zig": "zig",
  
    // --- DATA & CONFIG ---
    "json": "json",
    "jsonld": "json",
    "xml": "markup",
    "svg": "markup",
    "yaml": "yaml",
    "yml": "yaml",
    "toml": "toml",
    "ini": "ini",
    "env": "bash", // .env usually looks best with bash highlighting
    "conf": "ini",
    "csv": "csv",
  
    // --- SHELL & SCRIPTS ---
    "sh": "bash",
    "bash": "bash",
    "zsh": "bash",
    "ps1": "powershell",
    "bat": "batch",
    "cmd": "batch",
    "make": "makefile",
    "mak": "makefile",
    "dockerfile": "docker",
  
    // --- DATABASE ---
    "sql": "sql",
    "pgsql": "sql",
    "mysql": "sql",
    "plsql": "sql",
  
    // --- DOCUMENTATION ---
    "md": "markdown",
    "mdx": "markdown",
    "txt": "plaintext",
    "tex": "latex",
  
    // --- OTHERS ---
    "r": "r",
    "lua": "lua",
    "clj": "clojure",
    "erl": "erlang",
    "hs": "haskell",
    "asm": "nasm",
    "v": "verilog",
    "sv": "verilog",
};

export const getLanguageFromFilename = (filename: string): string => {
    if (!filename) return "plaintext";
    
    const ext = filename.split('.').pop()?.toLowerCase();
    
    if (!ext) return "plaintext";
  
    return LANGUAGE_MAP[ext] || "plaintext";
  };