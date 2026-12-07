export type ReviewSeverity = "Critical" | "High" | "Medium" | "Low"

export interface ParsedIssueItem {
  title: string
  severity?: ReviewSeverity
  affected?: string
  bodyMarkdown: string
}

export interface ParsedSection {
  title: string
  markdown: string
  items: ParsedIssueItem[]
}

export interface ParsedReview {
  overview: {
    summaryMarkdown: string
    riskLevel?: string
    issueCount?: string
  }
  criticalSections: ParsedSection[]
  additionalSections: ParsedSection[]
  recommendedFixesSections: ParsedSection[]
  finalSummarySections: ParsedSection[]
  otherSections: ParsedSection[]
  cleanedMarkdown: string
}

const PERSONA_SENTENCE_PATTERNS: RegExp[] = [
  /^(?:sure|certainly|of course|absolutely|happy to help)[!.,:\s-]*(?:here(?:'s| is)|below is)?[^.!?\n]*(?:code review|analysis|review of (?:your|the) (?:code|script|snippet))[^.!?\n]*[.!?:]?\s*/i,
  /^(?:here(?:'s| is)|below is)\s+(?:a |my |the )?(?:detailed |comprehensive |thorough )?(?:code review|technical analysis|review)[^.!?\n]*[.!?:]?\s*/i,
  /^as an? (?:\w+\s+){0,4}(?:code reviewer|software engineer|developer|ai(?: assistant)?)[^.!?\n]*[.!,]?\s*/i,
  /^(?:with|having)\s+(?:over\s+)?\d+\+?\s+years of (?:\w+\s+){0,3}experience[^.!?\n]*[.!,]?\s*/i,
  /^i(?:'ve| have)\s+(?:reviewed|analyzed|examined|inspected)\s+(?:your|the)\s+(?:submitted\s+)?(?:code|script|snippet|program|implementation)[^.!?\n]*[.!?:]?\s*/i,
  /^(?:my role is to|my mission is to|as requested,?\s*i will)[^.!?\n]*[.!?:]?\s*/i,
]

const PROMPT_LEAK_LINE_PATTERN =
  /^(?:ai system instruction|system instruction|role\s*&\s*responsibilities|strict output rules|required report structure|would you like any adjustments based on your specific needs)\b/i

/**
 * Safely removes AI persona introductions, fictional experience claims, and
 * conversational filler from the start of a review without deleting real findings.
 */
export function stripPersonaPreamble(raw: string): string {
  if (!raw || typeof raw !== "string") return ""

  const normalized = raw.replace(/\r\n/g, "\n").trim()
  const lines = normalized.split("\n")

  // Drop leading prompt-leakage lines or purely conversational opener lines.
  while (lines.length > 0) {
    const first = lines[0].trim()
    if (!first) {
      lines.shift()
      continue
    }
    if (PROMPT_LEAK_LINE_PATTERN.test(first)) {
      lines.shift()
      continue
    }
    // Never strip inside a heading or code block or list item.
    if (/^(?:#{1,6}\s|```|[-*+]\s|\d+\.\s|>|\|)/.test(first)) {
      break
    }

    let updated = first
    let matched = true
    while (matched && updated.length > 0) {
      matched = false
      for (const pattern of PERSONA_SENTENCE_PATTERNS) {
        const next = updated.replace(pattern, "").trimStart()
        if (next !== updated) {
          updated = next
          matched = true
        }
      }
    }

    if (updated === first) {
      break
    }

    if (updated.length === 0) {
      lines.shift()
    } else {
      lines[0] = updated
      break
    }
  }

  // Also strip trailing conversational prompt-leak sign-offs if present.
  while (lines.length > 0) {
    const last = lines[lines.length - 1].trim()
    if (!last) {
      lines.pop()
      continue
    }
    if (/^would you like any adjustments/i.test(last) || /^let me know if you(?:'d| would) like/i.test(last)) {
      lines.pop()
      continue
    }
    break
  }

  return lines.join("\n").trim()
}

function normalizeLegacyMarkers(markdown: string): string {
  const lines = markdown.split("\n")
  let inFence = false

  return lines
    .map((line) => {
      const trimmed = line.trim()
      if (trimmed.startsWith("```")) {
        inFence = !inFence
        return line
      }
      if (inFence) return line

      if (/^(?:❌\s*)?bad code\s*:?\s*$/i.test(trimmed)) {
        return "## Submitted Code"
      }
      if (/^(?:🔍\s*)?issues\s*:?\s*$/i.test(trimmed)) {
        return "## Critical Issues"
      }
      if (/^(?:✅\s*)?recommended fix(?:es)?\s*:?\s*$/i.test(trimmed)) {
        return "## Recommended Fixes"
      }
      if (/^(?:💡\s*)?improvements?\s*:?\s*$/i.test(trimmed)) {
        return "## Additional Findings"
      }
      return line
    })
    .join("\n")
}

function detectSeverity(text: string, fallbackSectionTitle = ""): ReviewSeverity | undefined {
  const explicitMatch = text.match(/\*\*severity\s*:?\*\*\s*:?\s*(critical|high|medium|low)/i) ||
    text.match(/(?:^|\n)\s*[-*]?\s*severity\s*:\s*(critical|high|medium|low)/i) ||
    text.match(/\[(critical|high|medium|low)\]/i)
  if (explicitMatch) {
    const word = explicitMatch[1].toLowerCase()
    if (word === "critical") return "Critical"
    if (word === "high") return "High"
    if (word === "medium") return "Medium"
    if (word === "low") return "Low"
  }

  const combined = `${fallbackSectionTitle}\n${text.split("\n")[0] || ""}`
  if (/\bcritical\b/i.test(combined)) return "Critical"
  if (/\bhigh(?:\s|-)?severity\b/i.test(combined)) return "High"
  if (/\bmedium(?:\s|-)?severity\b/i.test(combined)) return "Medium"
  if (/\blow(?:\s|-)?severity\b/i.test(combined)) return "Low"
  return undefined
}

function extractAffectedReference(text: string): string | undefined {
  const explicit =
    text.match(/\*\*affected(?:\s+(?:function|symbol|code|area))?\s*:?\*\*\s*:?\s*([^\n]+)/i) ||
    text.match(/(?:^|\n)\s*[-*]?\s*affected(?:\s+(?:function|symbol|code|area))?\s*:\s*([^\n]+)/i) ||
    text.match(/\*\*(?:function|location|symbol)\s*:?\*\*\s*:?\s*([^\n]+)/i)
  if (explicit) {
    return explicit[1].trim().replace(/^`|`$/g, "")
  }
  return undefined
}

function splitSectionIntoIssues(sectionTitle: string, markdown: string): ParsedIssueItem[] {
  const lines = markdown.split("\n")
  const items: ParsedIssueItem[] = []
  let inFence = false
  let currentTitle: string | null = null
  let buffer: string[] = []

  const flush = () => {
    if (!currentTitle) return
    const body = buffer.join("\n").trim()
    if (!body && !currentTitle) return
    items.push({
      title: currentTitle,
      severity: detectSeverity(`${currentTitle}\n${body}`, sectionTitle),
      affected: extractAffectedReference(body),
      bodyMarkdown: body,
    })
  }

  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed.startsWith("```")) {
      inFence = !inFence
    }
    if (!inFence) {
      const subHeading = line.match(/^#{3,4}\s+(.+)$/)
      if (subHeading) {
        flush()
        currentTitle = subHeading[1].trim()
        buffer = []
        continue
      }
    }
    if (currentTitle) {
      buffer.push(line)
    }
  }
  flush()

  // Do not drop preamble lines before the first ### subheading if they exist.
  if (items.length > 0) {
    const firstSubIdx = lines.findIndex((l) => /^#{3,4}\s+/.test(l))
    if (firstSubIdx > 0) {
      const preamble = lines.slice(0, firstSubIdx).join("\n").trim()
      if (preamble) {
        items.unshift({
          title: sectionTitle,
          severity: detectSeverity(preamble, sectionTitle),
          affected: extractAffectedReference(preamble),
          bodyMarkdown: preamble,
        })
      }
    }
  }

  return items
}

function classifyHeading(title: string): "overview" | "critical" | "additional" | "fixes" | "final" | "other" {
  const lower = title.toLowerCase()
  if (/\b(code review summary|review overview|overview)\b/.test(lower)) return "overview"
  if (/\b(final summary|conclusion|takeaways|next steps|overall assessment)\b/.test(lower)) return "final"
  if (/\b(recommended fix|recommended fixes|fixed code|refactored code|solution|remediation)\b/.test(lower)) return "fixes"
  if (/\b(critical|high-severity|high severity|security|vulnerabilit|bugs?|issues?)\b/.test(lower)) return "critical"
  if (/\b(additional|medium|low-severity|low severity|improvement|minor|quality|performance|style|maintainability|testing)\b/.test(lower)) return "additional"
  if (/\bsummary\b/.test(lower)) return "final"
  return "other"
}

/**
 * Parses sanitized Markdown review text into structured UI sections without
 * fabricating findings, severity counts, or code references.
 */
export function parseReviewContent(rawMarkdown: string): ParsedReview {
  const cleaned = stripPersonaPreamble(rawMarkdown)
  const normalized = normalizeLegacyMarkers(cleaned)

  const lines = normalized.split("\n")
  let inFence = false

  interface RawSection {
    title: string
    level: number
    lines: string[]
  }

  const sections: RawSection[] = []
  const introLines: string[] = []
  let current: RawSection | null = null

  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed.startsWith("```")) {
      inFence = !inFence
    }

    if (!inFence) {
      const h12 = line.match(/^(#{1,2})\s+(.+)$/)
      if (h12) {
        if (current) {
          sections.push(current)
        }
        current = {
          level: h12[1].length,
          title: h12[2].trim(),
          lines: [],
        }
        continue
      }
    }

    if (current) {
      current.lines.push(line)
    } else {
      introLines.push(line)
    }
  }
  if (current) {
    sections.push(current)
  }

  const overviewParts: string[] = []
  const introText = introLines.join("\n").trim()
  if (introText) {
    overviewParts.push(introText)
  }

  const criticalSections: ParsedSection[] = []
  const additionalSections: ParsedSection[] = []
  const recommendedFixesSections: ParsedSection[] = []
  const finalSummarySections: ParsedSection[] = []
  const otherSections: ParsedSection[] = []

  for (const sec of sections) {
    const body = sec.lines.join("\n").trim()
    const bucket = classifyHeading(sec.title)

    if (bucket === "overview") {
      if (body) overviewParts.push(body)
      continue
    }

    const parsed: ParsedSection = {
      title: sec.title,
      markdown: body,
      items: bucket === "critical" || bucket === "additional" ? splitSectionIntoIssues(sec.title, body) : [],
    }

    if (bucket === "critical") criticalSections.push(parsed)
    else if (bucket === "additional") additionalSections.push(parsed)
    else if (bucket === "fixes") recommendedFixesSections.push(parsed)
    else if (bucket === "final") finalSummarySections.push(parsed)
    else otherSections.push(parsed)
  }

  const overviewMarkdown = overviewParts.join("\n\n").trim()

  // Extract explicit risk & issue count only when actually present in the response.
  const riskMatch =
    cleaned.match(/\*\*overall risk(?:\s+assessment)?\s*:?\*\*\s*:?\s*(low|medium|high|critical)/i) ||
    cleaned.match(/(?:^|\n)\s*[-*]?\s*overall risk(?:\s+assessment)?\s*:\s*(low|medium|high|critical)/i)
  const riskLevel = riskMatch ? riskMatch[1].replace(/^./, (c) => c.toUpperCase()) : undefined

  const countMatch =
    cleaned.match(/\*\*issues detected\s*:?\*\*\s*:?\s*([^\n]+)/i) ||
    cleaned.match(/(?:^|\n)\s*[-*]?\s*issues detected\s*:\s*([^\n]+)/i)

  const parsedFindingCount =
    criticalSections.reduce((acc, s) => acc + s.items.length, 0) +
    additionalSections.reduce((acc, s) => acc + s.items.length, 0)

  const issueCount = countMatch
    ? countMatch[1].trim()
    : parsedFindingCount > 0
      ? `${parsedFindingCount} ${parsedFindingCount === 1 ? "finding" : "findings"}`
      : undefined

  return {
    overview: {
      summaryMarkdown: overviewMarkdown,
      riskLevel,
      issueCount,
    },
    criticalSections,
    additionalSections,
    recommendedFixesSections,
    finalSummarySections,
    otherSections,
    cleanedMarkdown: cleaned,
  }
}
