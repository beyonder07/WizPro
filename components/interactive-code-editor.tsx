"use client"

import type React from "react"
import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Check, Code2, Copy, LayoutList, FileText, Shield, Sparkles, Zap } from "lucide-react"
import { StructuredReviewPanel } from "@/components/structured-review-panel"
import { stripPersonaPreamble } from "@/lib/review-parser"

interface InteractiveCodeEditorProps {
  onReview: () => void
  isReviewing: boolean
  hasReview: boolean
  code: string
  setCode: (code: string) => void
  reviewResult?: string | { score?: number } | null
  language: string
  onLanguageChange: (lang: string) => void
}

export function InteractiveCodeEditor({
  onReview,
  isReviewing,
  hasReview,
  code,
  setCode,
  reviewResult,
  language,
  onLanguageChange,
}: InteractiveCodeEditorProps) {
  const editorRef = useRef<HTMLTextAreaElement>(null)
  const [viewMode, setViewMode] = useState<"structured" | "markdown">("structured")
  const [copiedReview, setCopiedReview] = useState(false)

  const handleCodeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCode(e.target.value)
  }

  const reviewText = typeof reviewResult === "string" ? reviewResult : ""
  const reviewScore = typeof reviewResult === "object" && reviewResult !== null ? reviewResult.score : undefined

  const handleCopyReview = async () => {
    if (!reviewText) return
    try {
      await navigator.clipboard.writeText(stripPersonaPreamble(reviewText))
      setCopiedReview(true)
      setTimeout(() => setCopiedReview(false), 1800)
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,45fr)_minmax(0,55fr)] gap-6 lg:gap-7 items-stretch text-left">
      {/* Left Panel: Code Editor (~45% on desktop) */}
      <Card className="code-editor flex flex-col min-w-0 overflow-hidden shadow-2xl border-orange-200 dark:border-gray-700 dark:bg-gray-800/60 lg:h-[74vh] lg:min-h-[540px] lg:max-h-[780px] transform-gpu">
        <div className="flex-shrink-0 gradient-orange dark:bg-gradient-to-r dark:from-gray-800 dark:to-gray-700 text-white px-4 py-3.5 flex items-center justify-between gap-3 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-400/20 to-red-400/20 dark:from-blue-400/10 dark:to-purple-400/10 pointer-events-none" />
          <div className="flex items-center gap-2.5 relative z-10 min-w-0">
            <Code2 className="w-5 h-5 shrink-0" />
            <span className="font-medium truncate">Code Editor</span>
            <Sparkles className="w-4 h-4 shrink-0 opacity-85" />
          </div>
          <div className="flex items-center gap-2 relative z-10 shrink-0">
            <Select value={language} onValueChange={onLanguageChange}>
              <SelectTrigger className="w-32 h-9 bg-orange-500/25 dark:bg-gray-700/70 border-orange-200/70 dark:border-gray-600 text-white backdrop-blur-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="javascript">JavaScript</SelectItem>
                <SelectItem value="typescript">TypeScript</SelectItem>
                <SelectItem value="python">Python</SelectItem>
                <SelectItem value="java">Java</SelectItem>
                <SelectItem value="c">C</SelectItem>
                <SelectItem value="cpp">C++</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex-1 min-h-0 flex flex-col bg-gradient-to-br from-orange-50/50 to-red-50/30 dark:from-gray-900/60 dark:to-gray-800/40 relative">
          <div className="flex items-center justify-between px-4 py-2 border-b border-orange-100/80 dark:border-gray-800/80 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono uppercase tracking-wider text-[11px]">{language}</span>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-red-400 rounded-full" />
              <span className="w-2.5 h-2.5 bg-yellow-400 rounded-full" />
              <span className="w-2.5 h-2.5 bg-green-400 rounded-full" />
            </div>
          </div>

          <textarea
            ref={editorRef}
            value={code}
            onChange={handleCodeChange}
            spellCheck={false}
            className="flex-1 w-full min-h-[280px] sm:min-h-[320px] lg:min-h-0 p-4 sm:p-5 font-mono text-xs sm:text-sm leading-6 bg-transparent border-none outline-none resize-none overflow-y-auto overflow-x-auto text-gray-800 dark:text-gray-100"
            placeholder="Write or paste your code here..."
          />
        </div>

        <div className="flex-shrink-0 p-4 border-t border-orange-200 dark:border-gray-700 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm">
          <Button
            onClick={onReview}
            disabled={isReviewing || !code.trim()}
            className="w-full gradient-orange dark:bg-gradient-to-r dark:from-blue-600 dark:to-purple-600 hover:opacity-90 text-white font-medium transition-all duration-200 hover:shadow-lg relative overflow-hidden group"
          >
            {isReviewing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                <span>Analyzing Code...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 mr-2" />
                Review Code
              </>
            )}
          </Button>
        </div>
      </Card>

      {/* Right Panel: AI Review (~55% on desktop, independently scrollable) */}
      <Card className="ai-review flex flex-col min-w-0 overflow-hidden shadow-2xl border-orange-200 dark:border-gray-700 dark:bg-gray-800/60 lg:h-[74vh] lg:min-h-[540px] lg:max-h-[780px] transform-gpu">
        {/* Sticky Header */}
        <div className="flex-shrink-0 sticky top-0 z-20 gradient-orange dark:bg-gradient-to-r dark:from-gray-800 dark:to-gray-700 text-white px-4 py-3.5 flex flex-wrap items-center justify-between gap-2 shadow-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            <Shield className="w-5 h-5 shrink-0" />
            <span className="font-medium truncate">AI Review</span>
            {hasReview && reviewScore !== undefined && (
              <Badge variant="secondary" className="bg-white text-orange-600 dark:bg-gray-700 dark:text-blue-400">
                Score: {reviewScore}/100
              </Badge>
            )}
          </div>

          {hasReview && reviewText && !isReviewing && (
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="inline-flex rounded-md bg-black/15 dark:bg-slate-900/60 p-0.5 border border-white/15">
                <button
                  type="button"
                  onClick={() => setViewMode("structured")}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                    viewMode === "structured"
                      ? "bg-white text-orange-700 dark:bg-slate-700 dark:text-white shadow-sm"
                      : "text-white/85 hover:text-white"
                  }`}
                >
                  <LayoutList className="w-3 h-3" />
                  <span className="hidden sm:inline">Structured</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("markdown")}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                    viewMode === "markdown"
                      ? "bg-white text-orange-700 dark:bg-slate-700 dark:text-white shadow-sm"
                      : "text-white/85 hover:text-white"
                  }`}
                >
                  <FileText className="w-3 h-3" />
                  <span className="hidden sm:inline">Report</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopyReview}
                className="inline-flex items-center gap-1 rounded-md bg-black/15 dark:bg-slate-900/60 hover:bg-black/25 px-2.5 py-1 text-[11px] font-medium text-white border border-white/15 transition-colors"
                aria-label="Copy full review"
              >
                {copiedReview ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-300" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span className="hidden sm:inline">Copy</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Independently Scrollable Review Body */}
        <div className="flex-1 min-h-[320px] max-h-[68vh] lg:min-h-0 lg:max-h-none overflow-y-auto overflow-x-hidden p-4 sm:p-6 bg-gradient-to-br from-white to-orange-50/30 dark:from-gray-900/70 dark:to-gray-800/40 text-left">
          {isReviewing ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[260px] text-center py-8">
              <div className="animate-spin rounded-full h-10 w-10 border-2 border-orange-500 border-t-transparent dark:border-blue-400 dark:border-t-transparent mb-4" />
              <h3 className="text-base font-semibold text-gray-800 dark:text-white mb-1">
                Analyzing submission...
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-xs">
                Checking security, edge cases, performance, and maintainability.
              </p>
            </div>
          ) : !hasReview || !reviewText ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[260px] text-center py-8">
              <div className="relative">
                <Code2 className="w-14 h-14 text-orange-300 dark:text-blue-400 mb-4" />
              </div>
              <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-white">No review yet</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm max-w-xs">
                Write or paste your code in the editor, then click &quot;Review Code&quot; to get AI-powered feedback.
              </p>
            </div>
          ) : (
            <StructuredReviewPanel review={reviewText} viewMode={viewMode} />
          )}
        </div>
      </Card>
    </div>
  )
}
