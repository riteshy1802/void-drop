"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

interface MarkdownPreviewProps {
  content: string; // The raw markdown string
}

export const MarkdownPreview = ({ content }: MarkdownPreviewProps) => {
  return (
    <div className="prose prose-invert max-w-none w-full font-sans overflow-x-auto break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw]}
        components={{
          // This custom 'code' component handles both inline code and blocks
          code({ node, inline, className, children, ...props }: any) {
            const match = /language-(\w+)/.exec(className || "");
            const language = match ? match[1] : "plaintext";

            return !inline ? (
              <div className="my-4 rounded-lg overflow-hidden border border-zinc-800">
                <div className="bg-zinc-900/50 px-4 py-1.5 border-b border-zinc-800 flex justify-between items-center">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                    {language}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <SyntaxHighlighter
                    style={vscDarkPlus}
                    language={language}
                    PreTag="div"
                    customStyle={{
                      margin: 0,
                      background: "transparent",
                      padding: "1rem",
                      fontSize: "0.85rem",
                    }}
                    {...props}
                  >
                    {String(children).replace(/\n$/, "")}
                  </SyntaxHighlighter>
                </div>
              </div>
            ) : (
              <code className="bg-zinc-800 px-1.5 py-0.5 rounded text-emerald-400 text-sm break-all" {...props}>
                {children}
              </code>
            );
          },
          // Customizing other elements to match "The Void" theme
          table: ({ children }) => (
            <div className="overflow-x-auto my-6 border border-zinc-800 rounded-lg">
              <table className="w-full text-sm text-left">{children}</table>
            </div>
          ),
          thead: ({ children }) => <thead className="bg-zinc-900 text-zinc-400">{children}</thead>,
          th: ({ children }) => <th className="px-4 py-2 border-b border-zinc-800 font-bold">{children}</th>,
          td: ({ children }) => <td className="px-4 py-2 border-b border-zinc-800 text-zinc-300">{children}</td>,
          a: ({ children, href }) => (
            <a href={href} className="text-emerald-500 hover:underline" target="_blank" rel="noreferrer">
              {children}
            </a>
          ),
          h1: ({ children }) => <h1 className="text-3xl font-bold text-zinc-100 mt-6 mb-4">{children}</h1>,
          h2: ({ children }) => <h2 className="text-2xl font-bold text-zinc-100 mt-5 mb-3">{children}</h2>,
          h3: ({ children }) => <h3 className="text-xl font-semibold text-zinc-200 mt-4 mb-2">{children}</h3>,
          h4: ({ children }) => <h4 className="text-lg font-semibold text-zinc-200 mt-3 mb-2">{children}</h4>,
          h5: ({ children }) => <h5 className="text-base font-semibold text-zinc-300 mt-2 mb-1">{children}</h5>,
          h6: ({ children }) => <h6 className="text-sm font-semibold text-zinc-300 mt-2 mb-1">{children}</h6>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};