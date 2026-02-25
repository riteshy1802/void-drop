"use client";

import JsonView from 'react18-json-view';
// Essential: Import the base and dark styles
import 'react18-json-view/src/style.css';
import 'react18-json-view/src/dark.css'; 

import { Braces, Copy } from "lucide-react";

interface JSONViewerProps {
  data: any; // The parsed JSON object
  filename?: string;
}

export const JSONViewer = ({ data, filename }: JSONViewerProps) => {
  return (
    <div className="w-full border border-zinc-800 rounded-xl bg-[#09090b] overflow-hidden">
      {/* Header Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-800 bg-zinc-900/30">
        <div className="flex items-center gap-2">
          <Braces className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-mono text-zinc-400">
            {filename || "payload.json"}
          </span>
        </div>
      </div>

      {/* Viewer Area */}
      <div className="p-4 overflow-auto max-h-[600px] custom-scrollbar font-mono text-sm">
        <JsonView 
          collapsed={1}
          src={data}
          dark={true} // Switches to dark.css variables
          theme="vscode" // Best for high-contrast "hacker" looks
          displaySize={true} // Shows "3 items" next to objects/arrays
          displayArrayIndex={true}
          enableClipboard={true}
          collapseStringsAfterLength={100}
          // Customizing the appearance via CSS variables
          style={{
             fontSize: '0.85rem',
             '--json-property': '#9cdcfe', // VS Code Blue
             '--json-number': '#b5cea8',   // VS Code Green
             '--json-string': '#ce9178',   // VS Code Orange
             '--json-boolean': '#569cd6',  // VS Code Light Blue
          } as React.CSSProperties}
        />
      </div>
    </div>
  );
};