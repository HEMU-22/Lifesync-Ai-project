import React, { useState } from "react";

const SAFE_URL_RE = /^(https?:\/\/|mailto:)/i;

/**
 * Render inline markdown safely without dangerouslySetInnerHTML.
 * Supports: <br> / <br/> / <br />, **bold**, *italic*, ~~strike~~, `code`, [label](url).
 * Any other raw HTML tags remain escaped as plain text nodes (XSS-safe).
 */
function renderInline(text, keyPrefix = "inl") {
  if (!text) return null;

  // Split on <br>, <br/>, <br /> (case-insensitive)
  const brParts = String(text).split(/<br\s*\/?>/gi);
  const output = [];

  brParts.forEach((segment, brIdx) => {
    if (brIdx > 0) {
      output.push(<br key={`${keyPrefix}-br-${brIdx}`} />);
    }
    if (segment) {
      output.push(...parseInlineTokens(segment, `${keyPrefix}-s${brIdx}`));
    }
  });

  return output;
}

function parseInlineTokens(str, keyPrefix) {
  const nodes = [];
  // Matches: `code`, [label](url), **bold**, __bold__, ~~strike~~, *italic*, _italic_
  const tokenRe =
    /(`[^`]+`)|(\[([^\]]+)\]\(([^)]+)\))|(\*\*([^*]+)\*\*)|(__([^_]+)__)|(~~([^~]+)~~)|(\*([^*]+)\*)|(\b_([^_]+)_\b)/g;

  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = tokenRe.exec(str)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(str.slice(lastIndex, match.index));
    }

    const key = `${keyPrefix}-${idx++}`;

    if (match[1]) {
      // Inline code
      nodes.push(
        <code
          key={key}
          className="rounded bg-slate-800/90 px-1.5 py-0.5 font-mono text-xs text-cyan-300"
        >
          {match[1].slice(1, -1)}
        </code>
      );
    } else if (match[2]) {
      // Link [label](url)
      const label = match[3];
      const url = match[4].trim();
      if (SAFE_URL_RE.test(url)) {
        nodes.push(
          <a
            key={key}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-400 underline underline-offset-2 hover:text-cyan-300"
          >
            {label}
          </a>
        );
      } else {
        nodes.push(match[2]);
      }
    } else if (match[5] || match[7]) {
      // Bold **text** or __text__
      const boldContent = match[6] || match[8];
      nodes.push(
        <strong key={key} className="font-bold text-white">
          {parseInlineTokens(boldContent, `${key}-b`)}
        </strong>
      );
    } else if (match[9]) {
      // Strikethrough ~~text~~
      nodes.push(
        <del key={key} className="text-slate-400 line-through">
          {match[10]}
        </del>
      );
    } else if (match[11] || match[13]) {
      // Italic *text* or _text_
      const italicContent = match[12] || match[14];
      nodes.push(
        <em key={key} className="italic text-slate-200">
          {italicContent}
        </em>
      );
    }

    lastIndex = tokenRe.lastIndex;
  }

  if (lastIndex < str.length) {
    nodes.push(str.slice(lastIndex));
  }

  return nodes;
}

function isTableSeparator(line) {
  const trimmed = line.trim();
  if (!trimmed.includes("|")) return false;
  const cells = splitTableRow(trimmed);
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

function splitTableRow(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
  if (trimmed.endsWith("|")) trimmed = trimmed.slice(0, -1);
  return trimmed.split("|").map((c) => c.trim());
}

function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-3.5 py-1.5 text-xs text-slate-400">
        <span className="font-mono text-cyan-400">{language || "code"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="text-xs font-medium text-slate-300 transition hover:text-white"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-slate-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}

/**
 * XSS-safe React Markdown + GFM renderer (no dangerouslySetInnerHTML).
 * Renders headings, paragraphs, bold, italic, inline code, fenced code blocks,
 * GFM tables, lists, blockquotes, horizontal rules, links, and <br> line breaks.
 */
export default function ReactMarkdown({ children }) {
  if (typeof children !== "string") {
    return <div className="space-y-2">{children}</div>;
  }

  const normalized = children.replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");
  const blocks = [];

  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Blank line
    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block ```lang
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim();
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1; // skip closing ```
      blocks.push(
        <CodeBlock key={`b-${blockKey++}`} language={lang} code={codeLines.join("\n")} />
      );
      continue;
    }

    // GFM Table: header row with '|' followed by separator row | --- | --- |
    if (
      trimmed.includes("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = splitTableRow(trimmed);
      i += 2; // skip header & separator
      const rows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes("|")) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      const key = `b-${blockKey++}`;
      blocks.push(
        <div
          key={key}
          className="my-3 overflow-x-auto rounded-xl border border-slate-700/80 bg-slate-950/70"
        >
          <table className="min-w-full border-collapse text-left text-xs">
            <thead className="bg-slate-800/80 text-slate-200">
              <tr>
                {headers.map((h, hIdx) => (
                  <th
                    key={`${key}-h-${hIdx}`}
                    className="border-b border-slate-700 px-3 py-2 font-semibold"
                  >
                    {renderInline(h, `${key}-h-${hIdx}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {rows.map((row, rIdx) => (
                <tr key={`${key}-r-${rIdx}`} className="hover:bg-slate-800/30">
                  {headers.map((_, cIdx) => (
                    <td
                      key={`${key}-r-${rIdx}-c-${cIdx}`}
                      className="px-3 py-2 align-top text-slate-300"
                    >
                      {renderInline(row[cIdx] || "", `${key}-r-${rIdx}-c-${cIdx}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(<hr key={`b-${blockKey++}`} className="my-3 border-slate-800" />);
      i += 1;
      continue;
    }

    // Headings
    const headingMatch = /^(#{1,4})\s+(.*)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const key = `b-${blockKey++}`;
      const cls =
        level === 1
          ? "mt-3 text-lg font-extrabold text-white"
          : level === 2
          ? "mt-3 text-base font-bold text-white"
          : "mt-2 text-sm font-bold text-cyan-200";
      blocks.push(
        <div key={key} className={cls}>
          {renderInline(text, key)}
        </div>
      );
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith("> ")) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2));
        i += 1;
      }
      const key = `b-${blockKey++}`;
      blocks.push(
        <blockquote
          key={key}
          className="my-2 border-l-2 border-cyan-400/60 bg-slate-900/50 pl-3 py-1 text-slate-300 italic"
        >
          {renderInline(quoteLines.join("\n"), key)}
        </blockquote>
      );
      continue;
    }

    // Unordered list (- or *)
    if (/^[-*•]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ""));
        i += 1;
      }
      const key = `b-${blockKey++}`;
      blocks.push(
        <ul key={key} className="my-1.5 list-disc space-y-1 pl-5 text-slate-200">
          {items.map((item, idx) => (
            <li key={`${key}-li-${idx}`}>{renderInline(item, `${key}-li-${idx}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list (1. 2. ...)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      const key = `b-${blockKey++}`;
      blocks.push(
        <ol key={key} className="my-1.5 list-decimal space-y-1 pl-5 text-slate-200">
          {items.map((item, idx) => (
            <li key={`${key}-ol-${idx}`}>{renderInline(item, `${key}-ol-${idx}`)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Standard paragraph (group consecutive plain lines)
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith("> ") &&
      !/^(#{1,4})\s+/.test(lines[i].trim()) &&
      !/^[-*•]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim()) &&
      !(lines[i].includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
    ) {
      paraLines.push(lines[i]);
      i += 1;
    }

    const key = `b-${blockKey++}`;
    blocks.push(
      <p key={key} className="leading-relaxed">
        {paraLines.map((pLine, pIdx) => (
          <React.Fragment key={`${key}-p-${pIdx}`}>
            {pIdx > 0 && <br />}
            {renderInline(pLine, `${key}-p-${pIdx}`)}
          </React.Fragment>
        ))}
      </p>
    );
  }

  return <div className="space-y-2 text-sm leading-relaxed break-words">{blocks}</div>;
}

export function Prism({ children, className }) {
  return (
    <pre
      className={`my-2 overflow-x-auto rounded-2xl border border-white/10 bg-[#090d24] p-3.5 font-mono text-xs text-cyan-300 ${
        className || ""
      }`}
    >
      <code>{children}</code>
    </pre>
  );
}
