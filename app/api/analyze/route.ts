import { type NextRequest, NextResponse } from "next/server"

// Simple predefined fallback analysis
const FALLBACK_ANALYSIS = {
  sentimentScore: 0.6,
  emotions: ["contemplative"],
  spiralStage: "Green",
  insights:
    "Your reflection shows thoughtful self-awareness. While detailed AI analysis is temporarily unavailable, your journaling practice demonstrates emotional intelligence and personal growth.",
  hfEmotions: [
    { label: "contemplative", score: 0.7 },
    { label: "neutral", score: 0.3 },
  ],
  hfSentiment: [{ label: "LABEL_1", score: 0.6 }],
  confidence: 70,
  fallbackUsed: true,
}

export async function POST(request: NextRequest) {
  try {
    console.log("Analysis API called")

    // Parse request body with error handling
    let requestData
    try {
      requestData = await request.json()
    } catch (parseError) {
      console.error("Failed to parse request body:", parseError)
      return NextResponse.json({ error: "Invalid request format" }, { status: 400 })
    }

    const { content, userId, journalEntryId } = requestData

    console.log("Request data:", {
      contentLength: content?.length,
      userId: userId?.substring(0, 8) + "...",
      journalEntryId,
    })

    // Validate required fields
    if (!content || typeof content !== "string" || content.trim().length === 0) {
      console.error("Missing or invalid content")
      return NextResponse.json({ error: "Content is required" }, { status: 400 })
    }

    if (!userId || typeof userId !== "string") {
      console.error("Missing or invalid userId")
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    // Check if we have any API keys configured
    const hasOpenAI = !!process.env.OPENAI_API_KEY
    const hasHuggingFace = !!process.env.HUGGING_FACE_API_KEY

    console.log("API availability:", { hasOpenAI, hasHuggingFace })

    // If no APIs are available, use fallback immediately
    if (!hasOpenAI && !hasHuggingFace) {
      console.log("No AI APIs available, using fallback analysis")
      return NextResponse.json({ analysis: FALLBACK_ANALYSIS })
    }

    // Try to use AI APIs with comprehensive error handling
    try {
      // Dynamic imports to avoid initialization errors
      const [{ analyzeJournalEntry }, { analyzeEmotionWithHuggingFace }] = await Promise.all([
        import("@/lib/openai"),
        import("@/lib/huggingface"),
      ])

      // Run analyses with timeout
      const analysisPromises = []

      if (hasOpenAI) {
        analysisPromises.push(
          Promise.race([
            analyzeJournalEntry(content),
            new Promise((_, reject) => setTimeout(() => reject(new Error("OpenAI timeout")), 15000)),
          ]).catch((error) => {
            console.error("OpenAI analysis failed:", error)
            return null
          }),
        )
      }

      if (hasHuggingFace) {
        analysisPromises.push(
          Promise.race([
            analyzeEmotionWithHuggingFace(content),
            new Promise((_, reject) => setTimeout(() => reject(new Error("HuggingFace timeout")), 15000)),
          ]).catch((error) => {
            console.error("HuggingFace analysis failed:", error)
            return null
          }),
        )
      }

      const [openaiResult, hfResult] = await Promise.all(analysisPromises)

      console.log("AI Analysis results:", {
        openaiSuccess: !!openaiResult,
        hfSuccess: !!hfResult,
      })

      // Combine results or use fallback
      if (openaiResult || hfResult) {
        const finalAnalysis = {
          sentimentScore: openaiResult?.sentimentScore || FALLBACK_ANALYSIS.sentimentScore,
          emotions: openaiResult?.emotions || FALLBACK_ANALYSIS.emotions,
          spiralStage: openaiResult?.spiralStage || FALLBACK_ANALYSIS.spiralStage,
          insights: openaiResult?.insights || FALLBACK_ANALYSIS.insights,
          hfEmotions: hfResult?.emotions || FALLBACK_ANALYSIS.hfEmotions,
          hfSentiment: hfResult?.sentiment || FALLBACK_ANALYSIS.hfSentiment,
          confidence: calculateConfidence(openaiResult, hfResult),
          fallbackUsed: false,
        }
        return NextResponse.json({ analysis: finalAnalysis })
      } else {
        throw new Error("All AI services failed")
      }
    } catch (aiError) {
      console.error("AI analysis completely failed:", aiError)
      return NextResponse.json({ analysis: FALLBACK_ANALYSIS })
    }
  } catch (error) {
    console.error("Critical analysis API error:", error)
    // Emergency fallback - always return something useful
    return NextResponse.json({ analysis: FALLBACK_ANALYSIS })
  }
}

function calculateConfidence(openaiResult: any, hfResult: any) {
  if (!openaiResult && !hfResult) return 50
  if (!openaiResult || !hfResult) return 65

  try {
    const openaiSentiment = openaiResult.sentimentScore || 0.5
    const hfSentiment = hfResult.sentiment?.[0]?.score || 0.5
    const agreement = 1 - Math.abs(openaiSentiment - hfSentiment)
    return Math.round(agreement * 100)
  } catch (error) {
    console.error("Confidence calculation error:", error)
    return 70
  }
}
