import React from "react";

/**
 * Built-in safe renderer for markdown when external packages are not installed.
 */
export default function ReactMarkdown({ children }) {
  if (typeof children !== "string") {
    return <div className="space-y-2">{children}</div>;
  }

  const lines = children.split("\n");
  return (
    <div className="space-y-2 text-sm leading-relaxed whitespace-pre-wrap">
      {lines.map((line, idx) => {
        if (line.startsWith("### ")) {
          return <h3 key={idx} className="text-base font-bold text-white mt-2">{line.slice(4)}</h3>;
        }
        if (line.startsWith("## ")) {
          return <h2 key={idx} className="text-lg font-bold text-white mt-3">{line.slice(3)}</h2>;
        }
        if (line.startsWith("# ")) {
          return <h1 key={idx} className="text-xl font-bold text-white mt-4">{line.slice(2)}</h1>;
        }
        if (line.startsWith("- ") || line.startsWith("* ")) {
          return (
            <div key={idx} className="flex items-start gap-2 ml-2">
              <span className="text-cyan-400 mt-1">•</span>
              <span>{line.slice(2)}</span>
            </div>
          );
        }
        return <p key={idx}>{line}</p>;
      })}
    </div>
  );
}

export function Prism({ children, className }) {
  return (
    <pre className={`p-3.5 my-2 rounded-2xl bg-[#090d24] border border-white/10 text-cyan-300 font-mono text-xs overflow-x-auto ${className || ""}`}>
      <code>{children}</code>
    </pre>
  );
}
