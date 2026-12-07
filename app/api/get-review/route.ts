import { NextRequest, NextResponse } from "next/server"
import { generateCodeReview } from "@/lib/ai-review"

/**
 * Handles POST /api/get-review to analyze submitted code with Gemini AI.
 */
export async function POST(request: NextRequest) {
  let body: { code?: unknown; language?: unknown }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 })
  }

  const code = typeof body.code === "string" ? body.code : ""
  const language = typeof body.language === "string" ? body.language : undefined

  if (!code.trim()) {
    return NextResponse.json({ error: "Code is required for review." }, { status: 400 })
  }

  try {
    const review = await generateCodeReview(code, language)
    return new NextResponse(review, {
      status: 200,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to generate code review."
    console.error("AI review generation failed:", error)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
