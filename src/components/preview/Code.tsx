import { getLanguageFromFilename } from "@/lib/maps/languageMap";
import SyntaxHighlighter from "react-syntax-highlighter";
import atelierCaveDark from "react-syntax-highlighter/dist/esm/styles/hljs/atelier-cave-dark";

export function CodePreview({ filename, code }: { filename: string, code: string }) {
  const language = getLanguageFromFilename(filename);

  return (
    <div className="rounded-lg w-[100%] overflow-hidden border border-zinc-800">
      <div className="bg-zinc-900 px-4 py-2 text-xs text-zinc-400 font-mono border-b border-zinc-800">
        {filename}
      </div>
      <SyntaxHighlighter
        language={language}
        style={atelierCaveDark}
        customStyle={{
          margin: 0,
          padding: '1.5rem',
          fontSize: '0.875rem',
          lineHeight: '1.5',
          background: 'transparent'
        }}
        showLineNumbers
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}