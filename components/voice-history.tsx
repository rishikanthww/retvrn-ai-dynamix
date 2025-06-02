"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { JournalAnalysisDisplay } from "./journal-analysis-display"
import { Mic, Play, Search, Brain } from "lucide-react"
import { getJournalEntries } from "@/app/actions/journal"
import { useAuth } from "@/components/auth/auth-provider"

export function VoiceHistory() {
  const { user } = useAuth()
  const [entries, setEntries] = useState<any[]>([])
  const [filteredEntries, setFilteredEntries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedEntry, setSelectedEntry] = useState<any>(null)

  useEffect(() => {
    if (user) {
      loadEntries()
    }
  }, [user])

  useEffect(() => {
    filterEntries()
  }, [entries, searchTerm])

  const loadEntries = async () => {
    if (!user) return

    const result = await getJournalEntries(user.id)
    if (result.data) {
      // Filter only voice entries
      const voiceEntries = result.data.filter((entry) => entry.entry_type === "voice")
      setEntries(voiceEntries)
    }
    setLoading(false)
  }

  const filterEntries = () => {
    let filtered = entries

    if (searchTerm) {
      filtered = filtered.filter(
        (entry) =>
          entry.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
          entry.emotional_analyses?.[0]?.ai_insights?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    setFilteredEntries(filtered)
  }

  const getEmotionColor = (emotion: string) => {
    const colors: { [key: string]: string } = {
      joy: "bg-yellow-100 text-yellow-800",
      happiness: "bg-yellow-100 text-yellow-800",
      sadness: "bg-blue-100 text-blue-800",
      anger: "bg-red-100 text-red-800",
      fear: "bg-purple-100 text-purple-800",
      neutral: "bg-gray-100 text-gray-800",
      gratitude: "bg-green-100 text-green-800",
      contemplative: "bg-indigo-100 text-indigo-800",
    }
    return colors[emotion?.toLowerCase()] || "bg-gray-100 text-gray-800"
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse">
            <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
          </div>
        ))}
      </div>
    )
  }

  if (selectedEntry) {
    const analysis = selectedEntry.emotional_analyses?.[0]
    if (analysis) {
      const analysisData = {
        sentimentScore: analysis.sentiment_score || 0.5,
        emotions: analysis.emotions?.openai || ["neutral"],
        spiralStage: analysis.spiral_stage_assessment || "Unknown",
        insights: analysis.ai_insights || "No insights available",
        hfEmotions: analysis.emotions?.huggingface || [],
        confidence: analysis.emotions?.confidence || 0,
      }

      return (
        <div className="space-y-4">
          <Button variant="outline" onClick={() => setSelectedEntry(null)} className="mb-4">
            ← Back to Voice History
          </Button>
          <JournalAnalysisDisplay analysis={analysisData} isSaved={true} />
        </div>
      )
    } else {
      return (
        <div className="space-y-4">
          <Button variant="outline" onClick={() => setSelectedEntry(null)} className="mb-4">
            ← Back to Voice History
          </Button>
          <Card>
            <CardContent className="text-center py-12">
              <Brain className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Analysis Available</h3>
              <p className="text-gray-600 dark:text-gray-300">
                This entry hasn't been analyzed yet. Analysis is only available for entries with AI processing.
              </p>
            </CardContent>
          </Card>
        </div>
      )
    }
  }

  return (
    <div className="space-y-6">
      {/* Search and Filter */}
      <Card className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mic className="h-5 w-5 text-purple-600" />
            Voice Journal History
          </CardTitle>
          <CardDescription>View and analyze your past voice recordings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search voice entries..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white/80 dark:bg-gray-800/80"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Entries List */}
      <div className="space-y-4">
        {filteredEntries.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Mic className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No voice entries found</h3>
              <p className="text-gray-600 dark:text-gray-300">
                {searchTerm ? "Try adjusting your search criteria" : "Start recording to see your voice entries here"}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredEntries.map((entry) => {
            const analysis = entry.emotional_analyses?.[0]
            const primaryEmotion =
              analysis?.emotions?.huggingface?.[0]?.label || analysis?.emotions?.openai?.[0] || "neutral"

            return (
              <Card
                key={entry.id}
                className="hover:shadow-lg transition-all duration-300 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-l-4 border-l-purple-500"
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                        <Mic className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {new Date(entry.created_at).toLocaleDateString("en-US", {
                            weekday: "long",
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {new Date(entry.created_at).toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {analysis && <Badge className={getEmotionColor(primaryEmotion)}>{primaryEmotion}</Badge>}
                      <Badge variant="outline" className="bg-purple-100 text-purple-800">
                        Voice
                      </Badge>
                    </div>
                  </div>

                  <p className="text-gray-700 dark:text-gray-300 mb-4 line-clamp-3">{entry.content}</p>

                  {analysis && (
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-4 mb-4">
                      <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2 flex items-center gap-2">
                        <Brain className="h-4 w-4" />
                        AI Insights
                      </h4>
                      <p className="text-blue-800 dark:text-blue-200 text-sm line-clamp-2">{analysis.ai_insights}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      {analysis && (
                        <>
                          <span>Sentiment: {((analysis.sentiment_score || 0.5) * 100).toFixed(0)}%</span>
                          {analysis.emotions?.confidence && <span>Confidence: {analysis.emotions.confidence}%</span>}
                        </>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Play className="h-4 w-4 mr-1" />
                        Play
                      </Button>
                      {analysis ? (
                        <Button variant="outline" size="sm" onClick={() => setSelectedEntry(entry)}>
                          <Brain className="h-4 w-4 mr-1" />
                          View Analysis
                        </Button>
                      ) : (
                        <Badge variant="outline" className="text-gray-500">
                          No Analysis
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}
