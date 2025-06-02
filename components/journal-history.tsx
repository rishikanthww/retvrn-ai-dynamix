"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { JournalAnalysisDisplay } from "./journal-analysis-display"
import { BookOpen, Mic, Brain, Search, Calendar, Eye } from "lucide-react"
import { getJournalEntries } from "@/app/actions/journal"
import { useAuth } from "@/components/auth/auth-provider"

export function JournalHistory() {
  const { user } = useAuth()
  const [entries, setEntries] = useState<any[]>([])
  const [filteredEntries, setFilteredEntries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedEntry, setSelectedEntry] = useState<any>(null)
  const [filterType, setFilterType] = useState("all")

  useEffect(() => {
    if (user) {
      loadEntries()
    }
  }, [user])

  useEffect(() => {
    filterEntries()
  }, [entries, searchTerm, filterType])

  const loadEntries = async () => {
    if (!user) return

    const result = await getJournalEntries(user.id)
    if (result.data) {
      setEntries(result.data)
    }
    setLoading(false)
  }

  const filterEntries = () => {
    let filtered = entries

    // Filter by type
    if (filterType !== "all") {
      filtered = filtered.filter((entry) => entry.entry_type === filterType)
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (entry) =>
          entry.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
          entry.emotional_analyses?.[0]?.ai_insights?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    setFilteredEntries(filtered)
  }

  const getEntryIcon = (type: string) => {
    switch (type) {
      case "voice":
        return <Mic className="h-4 w-4 text-blue-500" />
      case "ai_assisted":
        return <Brain className="h-4 w-4 text-purple-500" />
      default:
        return <BookOpen className="h-4 w-4 text-green-500" />
    }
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
            ← Back to History
          </Button>
          <JournalAnalysisDisplay analysis={analysisData} isSaved={true} />
        </div>
      )
    } else {
      return (
        <div className="space-y-4">
          <Button variant="outline" onClick={() => setSelectedEntry(null)} className="mb-4">
            ← Back to History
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
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Journal History
          </CardTitle>
          <CardDescription>View and analyze your past journal entries</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search entries..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={filterType === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterType("all")}
              >
                All
              </Button>
              <Button
                variant={filterType === "text" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterType("text")}
              >
                Text
              </Button>
              <Button
                variant={filterType === "voice" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterType("voice")}
              >
                Voice
              </Button>
              <Button
                variant={filterType === "ai_assisted" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterType("ai_assisted")}
              >
                AI-Guided
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Entries List */}
      <div className="space-y-4">
        {filteredEntries.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No entries found</h3>
              <p className="text-gray-600 dark:text-gray-300">
                {searchTerm || filterType !== "all"
                  ? "Try adjusting your search or filter criteria"
                  : "Start journaling to see your entries here"}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredEntries.map((entry) => {
            const analysis = entry.emotional_analyses?.[0]
            const primaryEmotion =
              analysis?.emotions?.huggingface?.[0]?.label || analysis?.emotions?.openai?.[0] || "neutral"

            return (
              <Card key={entry.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      {getEntryIcon(entry.entry_type)}
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white">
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
                      <Badge variant="outline">{entry.entry_type}</Badge>
                    </div>
                  </div>

                  <p className="text-gray-700 dark:text-gray-300 mb-4 line-clamp-3">{entry.content}</p>

                  {analysis && (
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 mb-4">
                      <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">AI Insights</h4>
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
                      {analysis ? (
                        <Button variant="outline" size="sm" onClick={() => setSelectedEntry(entry)}>
                          <Eye className="h-4 w-4 mr-1" />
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
