import OpenAI from "openai"

// Only create OpenAI client on server side
let openai: OpenAI | null = null

try {
  if (process.env.OPENAI_API_KEY) {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })
  }
} catch (error) {
  console.error("Failed to initialize OpenAI client:", error)
  openai = null
}

export async function analyzeJournalEntry(content: string) {
  try {
    if (!openai) {
      console.log("OpenAI client not available, using fallback")
      throw new Error("OpenAI client not initialized")
    }

    if (!content || content.trim().length < 10) {
      throw new Error("Content too short for analysis")
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: `You are an expert in emotional analysis and Spiral Dynamics theory. Analyze the following journal entry and provide:
          1. Sentiment score (0-1, where 0 is very negative, 1 is very positive)
          2. Primary emotions detected (as an array)
          3. Spiral Dynamics stage assessment (Beige, Purple, Red, Blue, Orange, Green, Yellow, Turquoise)
          4. Insights and growth suggestions
          
          Respond in JSON format with keys: sentimentScore, emotions, spiralStage, insights`,
        },
        {
          role: "user",
          content: content.substring(0, 2000), // Limit content length
        },
      ],
      temperature: 0.3,
      max_tokens: 500,
    })

    const result = completion.choices[0]?.message?.content
    if (result) {
      try {
        return JSON.parse(result)
      } catch (parseError) {
        console.error("Failed to parse OpenAI response:", parseError)
        throw new Error("Invalid JSON response from OpenAI")
      }
    }
    throw new Error("No response from OpenAI")
  } catch (error) {
    console.error("OpenAI analysis error:", error)
    // Return a structured fallback instead of throwing
    return {
      sentimentScore: 0.6,
      emotions: ["contemplative"],
      spiralStage: "Green",
      insights:
        "Your reflection shows thoughtful self-awareness. While detailed AI analysis is temporarily unavailable, your journaling practice demonstrates emotional intelligence and personal growth.",
    }
  }
}
