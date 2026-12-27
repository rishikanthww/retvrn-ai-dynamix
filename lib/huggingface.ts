import { HfInference } from "@huggingface/inference"

let hf: HfInference | null = null

try {
  if (process.env.HUGGING_FACE_API_KEY) {
    hf = new HfInference(process.env.HUGGING_FACE_API_KEY)
  }
} catch (error) {
  console.error("Failed to initialize Hugging Face client:", error)
  hf = null
}

export async function analyzeEmotionWithHuggingFace(text: string) {
  try {
    if (!hf) {
      console.log("Hugging Face client not available, using fallback")
      throw new Error("Hugging Face client not initialized")
    }

    if (!text || text.trim().length < 10) {
      throw new Error("Text too short for analysis")
    }

    // Limit text length to avoid API issues
    const limitedText = text.substring(0, 1000)

    // Use emotion classification model with timeout
    const emotionPromise = hf.textClassification({
      model: "j-hartmann/emotion-english-distilroberta-base",
      inputs: limitedText,
    })

    // Use sentiment analysis model with timeout
    const sentimentPromise = hf.textClassification({
      model: "cardiffnlp/twitter-roberta-base-sentiment-latest",
      inputs: limitedText,
    })

    // Set a timeout for the API calls
    const timeout = new Promise<[never, never]>((_, reject) =>
      setTimeout(() => reject(new Error("Hugging Face API timeout")), 10000),
    )

    const [emotionResult, sentimentResult] = await Promise.race([
      Promise.all([emotionPromise, sentimentPromise]),
      timeout,
    ])

    return {
      emotions: emotionResult,
      sentiment: sentimentResult,
    }
  } catch (error) {
    console.error("Hugging Face analysis error:", error)
    // Return structured fallback
    return {
      emotions: [
        { label: "contemplative", score: 0.7 },
        { label: "neutral", score: 0.3 },
      ],
      sentiment: [{ label: "LABEL_1", score: 0.6 }],
    }
  }
}

export async function generateInsights(text: string) {
  try {
    if (!hf) {
      throw new Error("Hugging Face client not initialized")
    }

    const result = await hf.textGeneration({
      model: "microsoft/DialoGPT-medium",
      inputs: `Analyze this emotional reflection and provide growth insights: "${text.substring(0, 500)}"`,
      parameters: {
        max_new_tokens: 100,
        temperature: 0.7,
      },
    })

    return result.generated_text
  } catch (error) {
    console.error("Hugging Face insight generation error:", error)
    return "Your reflection demonstrates emotional awareness and personal growth. Continue journaling to develop deeper insights."
  }
}
