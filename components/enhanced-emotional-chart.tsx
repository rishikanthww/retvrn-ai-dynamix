"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, Brain, Heart } from "lucide-react"
import { getEmotionalStats } from "@/app/actions/journal"
import { useAuth } from "@/components/auth/auth-provider"

export function EnhancedEmotionalChart() {
  const { user } = useAuth()
  const [emotionalData, setEmotionalData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      loadEmotionalData()
    }
  }, [user])

  const loadEmotionalData = async () => {
    if (!user) return

    const result = await getEmotionalStats(user.id)
    if (result.data) {
      setEmotionalData(result.data)
    }
    setLoading(false)
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Emotional Trends
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (emotionalData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Emotional Trends
          </CardTitle>
          <CardDescription>Your emotional patterns will appear here as you create journal entries</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No emotional data yet</h3>
            <p className="text-gray-600 dark:text-gray-300">
              Start journaling to see your emotional trends and patterns here
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Process data for visualization
  const recentEntries = emotionalData.slice(0, 7).reverse()
  const averageSentiment =
    emotionalData.reduce((acc, entry) => acc + (entry.sentiment_score || 0.5), 0) / emotionalData.length || 0.5

  // Extract top emotions from Hugging Face data
  const allEmotions = emotionalData.flatMap(
    (entry) => entry.emotions?.huggingface?.map((emotion: any) => emotion.label) || [],
  )
  const emotionCounts = allEmotions.reduce((acc: Record<string, number>, emotion: string) => {
    acc[emotion] = (acc[emotion] || 0) + 1
    return acc
  }, {} as Record<string, number>)
  const topEmotions: [string, number][] = (Object.entries(emotionCounts) as [string, number][])
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Emotional Analysis
        </CardTitle>
        <CardDescription>AI-powered insights from your journal entries</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Overall Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Heart className="h-4 w-4 text-blue-600" />
              <span className="font-medium">Average Sentiment</span>
            </div>
            <div className="text-2xl font-bold text-blue-600">{(averageSentiment * 100).toFixed(0)}%</div>
            <p className="text-sm text-blue-600/80">
              {averageSentiment > 0.6 ? "Positive" : averageSentiment > 0.4 ? "Neutral" : "Needs attention"}
            </p>
          </div>

          <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Brain className="h-4 w-4 text-green-600" />
              <span className="font-medium">Entries Analyzed</span>
            </div>
            <div className="text-2xl font-bold text-green-600">{emotionalData.length}</div>
            <p className="text-sm text-green-600/80">Total journal entries</p>
          </div>

          <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="h-4 w-4 text-purple-600" />
              <span className="font-medium">Growth Trend</span>
            </div>
            <div className="text-2xl font-bold text-purple-600">
              {recentEntries.length > 1 &&
              recentEntries[recentEntries.length - 1]?.sentiment_score > recentEntries[0]?.sentiment_score
                ? "↗"
                : recentEntries.length > 1
                  ? "↘"
                  : "→"}
            </div>
            <p className="text-sm text-purple-600/80">Recent direction</p>
          </div>
        </div>

        {/* Sentiment Timeline */}
        <div className="space-y-4">
          <h3 className="font-medium">Recent Sentiment Timeline</h3>
          <div className="space-y-2">
            {recentEntries.map((entry, index) => (
              <div key={index} className="flex items-center space-x-4">
                <span className="text-sm w-20 text-gray-500">{new Date(entry.created_at).toLocaleDateString()}</span>
                <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all duration-300 ${
                      entry.sentiment_score > 0.6
                        ? "bg-green-500"
                        : entry.sentiment_score > 0.4
                          ? "bg-yellow-500"
                          : "bg-red-500"
                    }`}
                    style={{ width: `${(entry.sentiment_score || 0.5) * 100}%` }}
                  />
                </div>
                <span className="text-sm w-12">{((entry.sentiment_score || 0.5) * 100).toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Emotions */}
        {topEmotions.length > 0 && (
          <div className="space-y-4">
            <h3 className="font-medium">Most Common Emotions</h3>
            <div className="flex flex-wrap gap-2">
              {topEmotions.map(([emotion, count]) => (
                <Badge key={emotion} variant="outline" className="capitalize">
                  {emotion} ({count})
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* AI Confidence */}
        {emotionalData.length > 0 && emotionalData[0].emotions?.confidence && (
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <h4 className="font-medium mb-2">AI Analysis Confidence</h4>
            <div className="flex items-center space-x-2">
              <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${emotionalData[0].emotions.confidence}%` }}
                />
              </div>
              <span className="text-sm font-medium">{emotionalData[0].emotions.confidence}%</span>
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              Agreement between OpenAI and Hugging Face models
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
