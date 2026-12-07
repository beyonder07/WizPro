"use client"

import React from "react"
import { AlertTriangle, CheckCircle2, Code2, FileCheck2, Info, ShieldAlert } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { MarkdownReview } from "@/components/markdown-review"
import { parseReviewContent, type ParsedIssueItem, type ParsedSection, type ReviewSeverity } from "@/lib/review-parser"

interface StructuredReviewPanelProps {
  review: string
  viewMode?: "structured" | "markdown"
}

function getSeverityBadgeClass(severity?: ReviewSeverity | string): string {
  const normalized = severity?.toLowerCase()
  if (normalized === "critical") {
    return "bg-red-100 text-red-800 border-red-200 dark:bg-red-950/70 dark:text-red-300 dark:border-red-800/70"
  }
  if (normalized === "high") {
    return "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950/70 dark:text-orange-300 dark:border-orange-800/70"
  }
  if (normalized === "medium") {
    return "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800/70"
  }
  if (normalized === "low") {
    return "bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800/70"
  }
  return "bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700"
}

function IssueItemCard({ item, tone }: { item: ParsedIssueItem; tone: "critical" | "additional" }) {
  const borderAccent =
    tone === "critical"
      ? "border-l-red-500 dark:border-l-red-400"
      : "border-l-amber-500 dark:border-l-amber-400"

  return (
    <div
      className={`rounded-lg border border-slate-200/90 dark:border-slate-700/80 border-l-4 ${borderAccent} bg-white/95 dark:bg-slate-900/70 p-4 shadow-sm text-left min-w-0 max-w-full`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2 mb-2.5">
        <h4 className="text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-white leading-snug text-left">
          {item.title}
        </h4>
        {item.severity && (
          <Badge variant="outline" className={`shrink-0 text-[11px] font-semibold ${getSeverityBadgeClass(item.severity)}`}>
            {item.severity}
          </Badge>
        )}
      </div>

      {item.affected && (
        <div className="mb-3 flex flex-wrap items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
          <span className="font-medium text-slate-500 dark:text-slate-400">Affected:</span>
          <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-sky-300 border border-slate-200 dark:border-slate-700 [word-break:normal] [overflow-wrap:break-word]">
            {item.affected}
          </code>
        </div>
      )}

      {item.bodyMarkdown && <MarkdownReview content={item.bodyMarkdown} />}
    </div>
  )
}

function SectionBlock({
  section,
  icon,
  tone,
}: {
  section: ParsedSection
  icon: React.ReactNode
  tone: "critical" | "additional" | "fixes" | "final" | "other"
}) {
  const headerTone =
    tone === "critical"
      ? "text-red-700 dark:text-red-300"
      : tone === "additional"
        ? "text-amber-700 dark:text-amber-300"
        : tone === "fixes"
          ? "text-emerald-700 dark:text-emerald-300"
          : tone === "final"
            ? "text-blue-700 dark:text-blue-300"
            : "text-slate-800 dark:text-slate-200"

  const wrapperTone =
    tone === "final"
      ? "border-blue-200/80 dark:border-blue-800/60 bg-blue-50/40 dark:bg-blue-950/20"
      : tone === "fixes"
        ? "border-emerald-200/80 dark:border-emerald-800/60 bg-emerald-50/30 dark:bg-emerald-950/10"
        : "border-slate-200/90 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-800/35"

  return (
    <section className={`rounded-xl border ${wrapperTone} p-4 sm:p-5 text-left min-w-0 max-w-full`}>
      <div className="flex items-center gap-2 mb-3">
        <span className={`shrink-0 ${headerTone}`}>{icon}</span>
        <h3 className={`text-sm sm:text-base font-semibold tracking-tight ${headerTone}`}>{section.title}</h3>
      </div>

      {section.items.length > 0 && (tone === "critical" || tone === "additional") ? (
        <div className="space-y-3">
          {section.items.map((item, idx) => (
            <IssueItemCard key={`${item.title}-${idx}`} item={item} tone={tone} />
          ))}
        </div>
      ) : (
        <MarkdownReview content={section.markdown} />
      )}
    </section>
  )
}

export function StructuredReviewPanel({ review, viewMode = "structured" }: StructuredReviewPanelProps) {
  const parsed = parseReviewContent(review)

  if (viewMode === "markdown") {
    return <MarkdownReview content={parsed.cleanedMarkdown} />
  }

  const hasAnyStructuredSection =
    Boolean(parsed.overview.summaryMarkdown) ||
    parsed.criticalSections.length > 0 ||
    parsed.additionalSections.length > 0 ||
    parsed.recommendedFixesSections.length > 0 ||
    parsed.finalSummarySections.length > 0 ||
    parsed.otherSections.length > 0

  if (!hasAnyStructuredSection) {
    return <MarkdownReview content={parsed.cleanedMarkdown} />
  }

  return (
    <div className="space-y-4 text-left min-w-0 max-w-full">
      {/* A. Review Overview */}
      {(parsed.overview.summaryMarkdown || parsed.overview.riskLevel || parsed.overview.issueCount) && (
        <section className="rounded-xl border border-orange-200/80 dark:border-slate-700 bg-white/95 dark:bg-slate-900/75 p-4 sm:p-5 shadow-sm text-left min-w-0 max-w-full">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <FileCheck2 className="h-4 w-4 text-orange-600 dark:text-blue-400 shrink-0" />
              <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                Review Overview
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {parsed.overview.riskLevel && (
                <Badge
                  variant="outline"
                  className={`text-[11px] font-semibold ${getSeverityBadgeClass(parsed.overview.riskLevel)}`}
                >
                  Risk: {parsed.overview.riskLevel}
                </Badge>
              )}
              {parsed.overview.issueCount && (
                <Badge
                  variant="secondary"
                  className="text-[11px] font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {/issue|finding/i.test(parsed.overview.issueCount)
                    ? parsed.overview.issueCount
                    : `Issues: ${parsed.overview.issueCount}`}
                </Badge>
              )}
            </div>
          </div>

          {parsed.overview.summaryMarkdown && <MarkdownReview content={parsed.overview.summaryMarkdown} />}
        </section>
      )}

      {/* B. Critical Issues */}
      {parsed.criticalSections.map((section, idx) => (
        <SectionBlock
          key={`critical-${section.title}-${idx}`}
          section={section}
          icon={<ShieldAlert className="h-4 w-4" />}
          tone="critical"
        />
      ))}

      {/* C. Additional Findings */}
      {parsed.additionalSections.map((section, idx) => (
        <SectionBlock
          key={`additional-${section.title}-${idx}`}
          section={section}
          icon={<AlertTriangle className="h-4 w-4" />}
          tone="additional"
        />
      ))}

      {/* D. Recommended Fixes */}
      {parsed.recommendedFixesSections.map((section, idx) => (
        <SectionBlock
          key={`fixes-${section.title}-${idx}`}
          section={section}
          icon={<Code2 className="h-4 w-4" />}
          tone="fixes"
        />
      ))}

      {/* Any non-standard sections preserved in full */}
      {parsed.otherSections.map((section, idx) => (
        <SectionBlock
          key={`other-${section.title}-${idx}`}
          section={section}
          icon={<Info className="h-4 w-4" />}
          tone="other"
        />
      ))}

      {/* E. Final Summary */}
      {parsed.finalSummarySections.map((section, idx) => (
        <SectionBlock
          key={`final-${section.title}-${idx}`}
          section={section}
          icon={<CheckCircle2 className="h-4 w-4" />}
          tone="final"
        />
      ))}
    </div>
  )
}
