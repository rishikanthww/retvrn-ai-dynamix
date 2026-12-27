import { type NextRequest, NextResponse } from "next/server"
import OpenAI from "openai"
import { getSupabaseServer } from "@/lib/supabase-server"

export async function POST(request: NextRequest) {
  const supabaseServer = await getSupabaseServer()
  const {
    data: { user },
  } = await supabaseServer.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }

  const contentLength = request.headers.get("content-length")
  if (contentLength && Number(contentLength) > 26 * 1024 * 1024) {
    return NextResponse.json({ error: "Request body exceeds the size limit" }, { status: 413 })
  }

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ error: "Audio transcription is not configured" }, { status: 503 })
  }

  const formData = await request.formData()
  const audioFile = formData.get("audio")

  if (!(audioFile instanceof File) || audioFile.size === 0) {
    return NextResponse.json({ error: "A non-empty audio file is required" }, { status: 400 })
  }
  if (!audioFile.type.startsWith("audio/")) {
    return NextResponse.json({ error: "The uploaded file must be audio" }, { status: 415 })
  }
  if (audioFile.size > 25 * 1024 * 1024) {
    return NextResponse.json({ error: "Audio file exceeds the 25 MB limit" }, { status: 413 })
  }

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: "whisper-1",
      language: "en",
      response_format: "text",
    })

    return NextResponse.json({ transcript: transcription })
  } catch (error) {
    console.error("Audio transcription failed:", error)
    return NextResponse.json({ error: "Audio transcription failed" }, { status: 502 })
  }
}
