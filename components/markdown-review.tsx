"use client"

import React, { useState } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import rehypeHighlight from "rehype-highlight"
import { Check, Copy } from "lucide-react"

interface MarkdownReviewProps {
  content: string
  className?: string
}

function extractTextFromChildren(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(extractTextFromChildren).join("")
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractTextFromChildren(node.props.children)
  }
  return ""
}

function CodeBlock({ children }: { children?: React.ReactNode }) {
  const [copied, setCopied] = useState(false)

  let language = "code"
  if (React.isValidElement<{ className?: string }>(children)) {
    const match = children.props.className?.match(/language-([\w-]+)/)
    if (match) language = match[1]
  }

  const rawText = extractTextFromChildren(children).replace(/\n$/, "")

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawText)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  }

  return (
    <div className="my-3.5 w-full max-w-full overflow-hidden rounded-lg border border-slate-800 bg-slate-950 text-slate-100 shadow-sm text-left">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-3.5 py-1.5 text-xs text-slate-400">
        <span className="font-mono uppercase tracking-wider text-[11px] text-slate-300">{language}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          aria-label="Copy code block"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="w-full overflow-x-auto p-3.5 text-xs sm:text-[13px] leading-relaxed font-mono text-slate-100 [&_code]:bg-transparent [&_code]:p-0 [&_code]:border-0 [&_code]:rounded-none [&_code]:text-inherit [&_code]:text-[inherit]">
        {children}
      </pre>
    </div>
  )
}

export function MarkdownReview({ content, className = "" }: MarkdownReviewProps) {
  return (
    <div className={`min-w-0 max-w-full text-left [word-break:normal] [overflow-wrap:break-word] ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white mt-1 mb-3 pb-2 border-b border-slate-200 dark:border-slate-700/80 text-left">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-base sm:text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100 mt-5 mb-2.5 text-left">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-sm sm:text-base font-semibold text-slate-800 dark:text-slate-100 mt-4 mb-1.5 text-left">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-3 mb-1 text-left">
              {children}
            </h4>
          ),
          p: ({ children }) => (
            <p className="text-sm leading-6 text-slate-700 dark:text-slate-200 mb-3 last:mb-0 text-left">
              {children}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="list-disc pl-5 space-y-1.5 mb-3.5 last:mb-0 text-sm leading-6 text-slate-700 dark:text-slate-200 text-left">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-5 space-y-1.5 mb-3.5 last:mb-0 text-sm leading-6 text-slate-700 dark:text-slate-200 text-left">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="pl-0.5 text-left [&>p]:mb-1.5 [&>p:last-child]:mb-0">{children}</li>,
          strong: ({ children }) => <strong className="font-semibold text-slate-900 dark:text-white">{children}</strong>,
          em: ({ children }) => <em className="italic text-slate-700 dark:text-slate-300">{children}</em>,
          blockquote: ({ children }) => (
            <blockquote className="my-3.5 border-l-4 border-orange-400 dark:border-blue-500 bg-orange-50/70 dark:bg-slate-800/60 pl-4 pr-3 py-2 rounded-r-md text-sm text-slate-700 dark:text-slate-200 text-left [&>p:last-child]:mb-0">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-5 border-slate-200 dark:border-slate-700/80" />,
          pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
          code: ({ className: codeClassName, children }) => {
            const isBlock = Boolean(codeClassName && /(?:language-|hljs)/.test(codeClassName))
            if (isBlock) {
              return <code className={`${codeClassName} font-mono whitespace-pre`}>{children}</code>
            }
            return (
              <code className="font-mono text-[12.5px] px-1.5 py-0.5 mx-0.5 rounded bg-orange-100/75 dark:bg-slate-800 text-orange-900 dark:text-sky-300 border border-orange-200/80 dark:border-slate-700 [word-break:normal] [overflow-wrap:break-word]">
                {children}
              </code>
            )
          },
          table: ({ children }) => (
            <div className="my-4 w-full max-w-full overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700/80">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">{children}</table>
            </div>
          ),
          thead: ({ children }) => <thead className="bg-slate-100 dark:bg-slate-800/90">{children}</thead>,
          tbody: ({ children }) => <tbody className="divide-y divide-slate-200 dark:divide-slate-800">{children}</tbody>,
          tr: ({ children }) => <tr className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">{children}</tr>,
          th: ({ children }) => (
            <th className="px-3 py-2 font-semibold text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-700 whitespace-nowrap text-left">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-3 py-2 text-slate-700 dark:text-slate-200 align-top text-left">{children}</td>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-orange-600 dark:text-blue-400 underline underline-offset-2 hover:opacity-80"
            >
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
