"use server"

import { getSupabaseServer } from "@/lib/supabase-server"
import { revalidatePath } from "next/cache"

export async function createJournalEntry(formData: FormData) {
  const supabaseServer = await getSupabaseServer()
  const {
    data: { user },
  } = await supabaseServer.auth.getUser()
  if (!user) return { error: "Authentication required" }

  const content = formData.get("content") as string
  const entryType = formData.get("entryType") as string
  const userId = user.id
  const analysisDataStr = formData.get("analysisData") as string
  let analysisData = null

  if (analysisDataStr) {
    try {
      analysisData = JSON.parse(analysisDataStr)
    } catch (e) {
      console.error("Failed to parse analysis data:", e)
    }
  }

  if (!content || !userId) {
    return { error: "Missing required fields" }
  }

  try {
    // Create journal entry
    const { data: journalEntry, error: journalError } = await supabaseServer
      .from("journal_entries")
      .insert({
        user_id: userId,
        content,
        entry_type: entryType || "text",
      })
      .select()
      .single()

    if (journalError) {
      throw journalError
    }

    // If we have analysis data, save it directly
    if (analysisData) {
      const { error: analysisError } = await supabaseServer.from("emotional_analyses").insert({
        journal_entry_id: journalEntry.id,
        sentiment_score: analysisData.sentimentScore || 0.5,
        emotions: {
          openai: analysisData.emotions || ["neutral"],
          huggingface: analysisData.hfEmotions || [],
          confidence: analysisData.confidence || 70,
        },
        spiral_stage_assessment: analysisData.spiralStage || "Green",
        ai_insights: analysisData.insights || "No insights available",
      })

      if (analysisError) {
        console.error("Analysis save error:", analysisError)
      }
    } else {
      // If no analysis data provided, call the API for analysis
      try {
        const analysisResponse = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/analyze`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            content,
            userId,
            journalEntryId: journalEntry.id,
          }),
        })

        if (analysisResponse.ok) {
          const { analysis } = await analysisResponse.json()

          // Save analysis
          const { error: analysisError } = await supabaseServer.from("emotional_analyses").insert({
            journal_entry_id: journalEntry.id,
            sentiment_score: analysis.sentimentScore || 0.5,
            emotions: {
              openai: analysis.emotions || ["neutral"],
              huggingface: analysis.hfEmotions || [],
              confidence: analysis.confidence || 70,
            },
            spiral_stage_assessment: analysis.spiralStage || "Green",
            ai_insights: analysis.insights || "No insights available",
          })

          if (analysisError) {
            console.error("Analysis save error:", analysisError)
          }
        } else {
          console.error("Analysis API error:", await analysisResponse.text())
        }
      } catch (error) {
        console.error("Analysis API error:", error)
      }
    }

    revalidatePath("/")
    return { success: true, entry: journalEntry }
  } catch (error) {
    console.error("Journal entry error:", error)
    return { error: "Failed to create journal entry" }
  }
}

export async function getJournalEntries(userId: string) {
  const supabaseServer = await getSupabaseServer()
  const {
    data: { user },
  } = await supabaseServer.auth.getUser()
  if (!user) return { error: "Authentication required", data: [] }
  if (userId !== user.id) return { error: "Authentication mismatch", data: [] }
  try {
    const { data, error } = await supabaseServer
      .from("journal_entries")
      .select(`
        *,
        emotional_analyses (*)
      `)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })

    if (error) throw error
    return { data }
  } catch (error) {
    console.error("Get journal entries error:", error)
    return { error: "Failed to fetch journal entries" }
  }
}

export async function getEmotionalStats(userId: string) {
  const supabaseServer = await getSupabaseServer()
  const {
    data: { user },
  } = await supabaseServer.auth.getUser()
  if (!user) return { error: "Authentication required", data: [] }
  if (userId !== user.id) return { error: "Authentication mismatch", data: [] }
  try {
    const { data, error } = await supabaseServer
      .from("emotional_analyses")
      .select(`
        sentiment_score,
        emotions,
        created_at,
        journal_entries!inner(user_id)
      `)
      .eq("journal_entries.user_id", userId)
      .order("created_at", { ascending: false })
      .limit(30)

    if (error) throw error
    return { data }
  } catch (error) {
    console.error("Get emotional stats error:", error)
    return { error: "Failed to fetch emotional statistics" }
  }
}
