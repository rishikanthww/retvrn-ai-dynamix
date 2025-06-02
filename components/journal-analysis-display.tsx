"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Brain, Tag, CheckCircle, Save } from "lucide-react"

interface AnalysisData {
  sentimentScore: number
  emotions: string[]
  spiralStage: string
  insights: string
  hfEmotions?: Array<{ label: string; score: number }>
  confidence?: number
}

interface JournalAnalysisDisplayProps {
  analysis: AnalysisData
  onSave?: () => void
  isSaving?: boolean
  isSaved?: boolean
}

export function JournalAnalysisDisplay({ analysis, onSave, isSaving, isSaved }: JournalAnalysisDisplayProps) {
  const primaryEmotion = analysis.hfEmotions?.[0]?.label || analysis.emotions[0] || "neutral"
  const emotionScore = analysis.hfEmotions?.[0]?.score || analysis.sentimentScore

  const getIntensity = (score: number) => {
    if (score > 0.7) return "high"
    if (score > 0.4) return "medium"
    return "low"
  }

  const getEmotionColor = (emotion: string) => {
    const colors: { [key: string]: string } = {
      joy: "bg-yellow-100 text-yellow-800",
      happiness: "bg-yellow-100 text-yellow-800",
      sadness: "bg-blue-100 text-blue-800",
      anger: "bg-red-100 text-red-800",
      fear: "bg-purple-100 text-purple-800",
      surprise: "bg-green-100 text-green-800",
      neutral: "bg-gray-100 text-gray-800",
      love: "bg-pink-100 text-pink-800",
      excitement: "bg-orange-100 text-orange-800",
      gratitude: "bg-green-100 text-green-800",
      contemplative: "bg-indigo-100 text-indigo-800",
    }
    return colors[emotion.toLowerCase()] || "bg-gray-100 text-gray-800"
  }

  return (
    <div className="space-y-6">
      {/* Success Message */}
      <Alert className="border-green-200 bg-green-50 dark:bg-green-900/20">
        <CheckCircle className="h-4 w-4 text-green-600" />
        <AlertDescription className="text-green-800 dark:text-green-200">
          Analysis complete! Review your emotional insights.
        </AlertDescription>
      </Alert>

      {/* Action Buttons */}
      {onSave && (
        <div className="flex gap-4">
          <Button
            className="flex-1 bg-green-600 hover:bg-green-700"
            size="lg"
            onClick={onSave}
            disabled={isSaving || isSaved}
          >
            <Save className="h-5 w-5 mr-2" />
            {isSaving ? "Saving..." : isSaved ? "Saved to History" : "Save to History"}
          </Button>
        </div>
      )}

      {/* Analysis Results */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-purple-600" />
              AI Analysis Results
            </CardTitle>
            <Badge variant="outline" className="bg-blue-100 text-blue-800">
              AI Generated
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Primary Emotion */}
          <div>
            <h3 className="font-semibold text-lg mb-2">Primary Emotion</h3>
            <Badge className={`text-lg px-4 py-2 ${getEmotionColor(primaryEmotion)}`}>{primaryEmotion}</Badge>
          </div>

          {/* Intensity */}
          <div>
            <h3 className="font-semibold text-lg mb-2">Intensity</h3>
            <div className="flex items-center gap-3">
              <span className="text-lg capitalize">{getIntensity(emotionScore)}</span>
              <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all duration-300 ${
                    emotionScore > 0.7 ? "bg-red-500" : emotionScore > 0.4 ? "bg-yellow-500" : "bg-green-500"
                  }`}
                  style={{ width: `${emotionScore * 100}%` }}
                />
              </div>
              <span className="text-sm text-gray-500">{(emotionScore * 100).toFixed(0)}%</span>
            </div>
          </div>

          {/* Insights */}
          <div>
            <h3 className="font-semibold text-lg mb-2">AI Insights</h3>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{analysis.insights}</p>
          </div>

          {/* All Detected Emotions */}
          {analysis.hfEmotions && analysis.hfEmotions.length > 0 && (
            <div>
              <h3 className="font-semibold text-lg mb-3">Detected Emotions:</h3>
              <div className="flex flex-wrap gap-2">
                {analysis.hfEmotions.slice(0, 5).map((emotion, index) => (
                  <Badge key={index} variant="outline" className={`${getEmotionColor(emotion.label)} border-current`}>
                    <Tag className="h-3 w-3 mr-1" />
                    {emotion.label} ({(emotion.score * 100).toFixed(0)}%)
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Spiral Dynamics Assessment */}
          <div>
            <h3 className="font-semibold text-lg mb-2">Spiral Dynamics Stage</h3>
            <Badge className="bg-blue-100 text-blue-800 text-lg px-4 py-2">{analysis.spiralStage}</Badge>
          </div>

          {/* Confidence Score */}
          {analysis.confidence && (
            <div>
              <h3 className="font-semibold text-lg mb-2">Analysis Confidence</h3>
              <div className="flex items-center gap-3">
                <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div
                    className="bg-blue-500 h-3 rounded-full transition-all duration-300"
                    style={{ width: `${analysis.confidence}%` }}
                  />
                </div>
                <span className="font-medium">{analysis.confidence}%</span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Agreement between AI models</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
