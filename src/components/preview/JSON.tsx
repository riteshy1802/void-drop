"use client";

import JsonView from 'react18-json-view';
// Essential: Import the base and dark styles
import 'react18-json-view/src/style.css';
import 'react18-json-view/src/dark.css'; 

import { Braces, Copy } from "lucide-react";

interface JSONViewerProps {
  data: any; // The parsed JSON object
  filename?: string;
  isLimited?: boolean;
  totalCount?: number;
}

export const JSONViewer = ({ data, filename, isLimited, totalCount }: JSONViewerProps) => {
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
      <div className="p-4 overflow-x-hidden overflow-y-auto max-h-[70vh] custom-scrollbar font-mono text-sm w-full">
        <JsonView 
          collapsed={2}
          src={data}
          dark={true}
          theme="vscode"
          displaySize={true}
          displayArrayIndex={false}
          enableClipboard={false}
          collapseStringsAfterLength={50}
          style={{
             fontSize: '0.85rem',
             '--json-property': '#9cdcfe',
             '--json-number': '#b5cea8',
             '--json-string': '#ce9178',
             '--json-boolean': '#569cd6',
          } as React.CSSProperties}
        />
      </div>
    </div>
  );
};