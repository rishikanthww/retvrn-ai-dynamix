"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Brain, TrendingUp, Heart, Target, Calendar, Lightbulb, BarChart3, PieChart } from "lucide-react"
import { getJournalEntries, getEmotionalStats } from "@/app/actions/journal"
import { useAuth } from "@/components/auth/auth-provider"

export function AnalysisDashboard() {
  const { user } = useAuth()
  const [journalEntries, setJournalEntries] = useState<any[]>([])
  const [emotionalStats, setEmotionalStats] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeAnalysis, setActiveAnalysis] = useState("overview")

  useEffect(() => {
    if (user) {
      loadAnalysisData()
    }
  }, [user])

  const loadAnalysisData = async () => {
    if (!user) return

    try {
      const [entriesResult, statsResult] = await Promise.all([getJournalEntries(user.id), getEmotionalStats(user.id)])

      if (entriesResult.data) {
        setJournalEntries(entriesResult.data)
      }

      if (statsResult.data) {
        setEmotionalStats(statsResult.data)
      }
    } catch (error) {
      console.error("Error loading analysis data:", error)
    } finally {
      setLoading(false)
    }
  }

  // Calculate insights
  const totalEntries = journalEntries.length
  const voiceEntries = journalEntries.filter((e) => e.entry_type === "voice").length
  const textEntries = journalEntries.filter((e) => e.entry_type === "text").length
  const aiAssistedEntries = journalEntries.filter((e) => e.entry_type === "ai_assisted").length

  const averageSentiment =
    emotionalStats.reduce((acc, stat) => acc + (stat.sentiment_score || 0.5), 0) / emotionalStats.length || 0.5

  const recentEntries = journalEntries.slice(0, 7)
  const sentimentTrend =
    recentEntries.length > 1
      ? recentEntries[0]?.emotional_analyses?.[0]?.sentiment_score >
        recentEntries[recentEntries.length - 1]?.emotional_analyses?.[0]?.sentiment_score
        ? "improving"
        : "declining"
      : "stable"

  // Extract emotions from all entries
  const allEmotions = journalEntries.flatMap((entry) => {
    const analysis = entry.emotional_analyses?.[0]
    return analysis?.emotions?.huggingface?.map((emotion: any) => emotion.label) || []
  })

  const emotionCounts = allEmotions.reduce((acc: Record<string, number>, emotion: string) => {
    acc[emotion] = (acc[emotion] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const topEmotions: [string, number][] = (Object.entries(emotionCounts) as [string, number][])
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)

  // Spiral Dynamics analysis
  const spiralStages = journalEntries
    .map((entry) => entry.emotional_analyses?.[0]?.spiral_stage_assessment)
    .filter(Boolean)
  const currentStage = spiralStages[0] || "Green"
  const stageConsistency = spiralStages.filter((stage) => stage === currentStage).length / spiralStages.length || 0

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">AI-Powered Analysis</h2>
        <p className="text-gray-600 dark:text-gray-300">
          Comprehensive insights from your emotional journey and growth patterns
        </p>
      </div>

      <Tabs value={activeAnalysis} onValueChange={setActiveAnalysis} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="emotions">Emotions</TabsTrigger>
          <TabsTrigger value="patterns">Patterns</TabsTrigger>
          <TabsTrigger value="growth">Growth</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-600 dark:text-blue-400 text-sm font-medium">Total Entries</p>
                    <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">{totalEntries}</p>
                  </div>
                  <BarChart3 className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-600 dark:text-green-400 text-sm font-medium">Avg Sentiment</p>
                    <p className="text-2xl font-bold text-green-900 dark:text-green-100">
                      {(averageSentiment * 100).toFixed(0)}%
                    </p>
                  </div>
                  <Heart className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-600 dark:text-purple-400 text-sm font-medium">Voice Entries</p>
                    <p className="text-2xl font-bold text-purple-900 dark:text-purple-100">{voiceEntries}</p>
                  </div>
                  <Brain className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-amber-600 dark:text-amber-400 text-sm font-medium">Current Stage</p>
                    <p className="text-2xl font-bold text-amber-900 dark:text-amber-100">{currentStage}</p>
                  </div>
                  <Target className="h-8 w-8 text-amber-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Insights */}
          <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-indigo-600" />
                Recent AI Insights
              </CardTitle>
              <CardDescription>Key observations from your latest entries</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-white/60 dark:bg-gray-800/60 rounded-lg border-l-4 border-l-indigo-500">
                <h4 className="font-semibold text-indigo-900 dark:text-indigo-100 mb-2">Emotional Trend Analysis</h4>
                <p className="text-indigo-800 dark:text-indigo-200">
                  Your sentiment is currently{" "}
                  <span className={sentimentTrend === "improving" ? "text-green-600" : "text-amber-600"}>
                    {sentimentTrend}
                  </span>
                  . Recent entries show a focus on {topEmotions[0]?.[0] || "self-reflection"} and personal growth
                  patterns.
                </p>
              </div>

              <div className="p-4 bg-white/60 dark:bg-gray-800/60 rounded-lg border-l-4 border-l-green-500">
                <h4 className="font-semibold text-green-900 dark:text-green-100 mb-2">Spiral Dynamics Assessment</h4>
                <p className="text-green-800 dark:text-green-200">
                  You're consistently operating from the <strong>{currentStage}</strong> stage with{" "}
                  {(stageConsistency * 100).toFixed(0)}% consistency. This indicates stable consciousness development
                  with room for integration.
                </p>
              </div>

              <div className="p-4 bg-white/60 dark:bg-gray-800/60 rounded-lg border-l-4 border-l-purple-500">
                <h4 className="font-semibold text-purple-900 dark:text-purple-100 mb-2">Growth Recommendations</h4>
                <ul className="text-purple-800 dark:text-purple-200 space-y-1">
                  <li>• Continue regular journaling to maintain emotional awareness</li>
                  <li>• Explore voice journaling for deeper emotional expression</li>
                  <li>• Practice integrating different perspectives in your reflections</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Entry Type Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Entry Type Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    Text Entries
                  </span>
                  <div className="flex items-center gap-2">
                    <Progress value={(textEntries / totalEntries) * 100} className="w-24" />
                    <span className="text-sm font-medium">{textEntries}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                    Voice Entries
                  </span>
                  <div className="flex items-center gap-2">
                    <Progress value={(voiceEntries / totalEntries) * 100} className="w-24" />
                    <span className="text-sm font-medium">{voiceEntries}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    AI-Assisted
                  </span>
                  <div className="flex items-center gap-2">
                    <Progress value={(aiAssistedEntries / totalEntries) * 100} className="w-24" />
                    <span className="text-sm font-medium">{aiAssistedEntries}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="emotions" className="space-y-6">
          {/* Top Emotions */}
          <Card className="bg-gradient-to-r from-pink-50 to-rose-50 dark:from-pink-900/20 dark:to-rose-900/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-pink-600" />
                Most Common Emotions
              </CardTitle>
              <CardDescription>Emotions detected across all your entries</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topEmotions.map(([emotion, count], index) => (
                  <div key={emotion} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-4 h-4 rounded-full ${
                          index === 0
                            ? "bg-pink-500"
                            : index === 1
                              ? "bg-purple-500"
                              : index === 2
                                ? "bg-blue-500"
                                : index === 3
                                  ? "bg-green-500"
                                  : "bg-gray-500"
                        }`}
                      ></div>
                      <span className="font-medium capitalize">{emotion}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Progress value={((count as number) / totalEntries) * 100} className="w-24" />
                      <Badge variant="outline">{count}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Sentiment Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Sentiment Timeline
              </CardTitle>
              <CardDescription>Your emotional sentiment over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentEntries.slice(0, 10).map((entry, index) => {
                  const sentiment = entry.emotional_analyses?.[0]?.sentiment_score || 0.5
                  return (
                    <div key={entry.id} className="flex items-center gap-4">
                      <span className="text-sm w-20 text-gray-500">
                        {new Date(entry.created_at).toLocaleDateString()}
                      </span>
                      <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                        <div
                          className={`h-3 rounded-full transition-all duration-300 ${
                            sentiment > 0.7 ? "bg-green-500" : sentiment > 0.4 ? "bg-yellow-500" : "bg-red-500"
                          }`}
                          style={{ width: `${sentiment * 100}%` }}
                        />
                      </div>
                      <span className="text-sm w-12">{(sentiment * 100).toFixed(0)}%</span>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="patterns" className="space-y-6">
          {/* Writing Patterns */}
          <Card className="bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-900/20 dark:to-blue-900/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-cyan-600" />
                Writing Patterns
              </CardTitle>
              <CardDescription>When and how you prefer to journal</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-white/60 dark:bg-gray-800/60 rounded-lg">
                  <h4 className="font-medium mb-2">Preferred Entry Type</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Text</span>
                      <span>{((textEntries / totalEntries) * 100).toFixed(0)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Voice</span>
                      <span>{((voiceEntries / totalEntries) * 100).toFixed(0)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>AI-Assisted</span>
                      <span>{((aiAssistedEntries / totalEntries) * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-white/60 dark:bg-gray-800/60 rounded-lg">
                  <h4 className="font-medium mb-2">Entry Frequency</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>This Week</span>
                      <span>
                        {
                          journalEntries.filter(
                            (e) => new Date(e.created_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
                          ).length
                        }
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>This Month</span>
                      <span>
                        {
                          journalEntries.filter(
                            (e) => new Date(e.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                          ).length
                        }
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Average/Week</span>
                      <span>
                        {(
                          totalEntries /
                          Math.max(
                            1,
                            Math.ceil(
                              (Date.now() -
                                new Date(
                                  journalEntries[journalEntries.length - 1]?.created_at || Date.now(),
                                ).getTime()) /
                                (7 * 24 * 60 * 60 * 1000),
                            ),
                          )
                        ).toFixed(1)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Emotional Consistency */}
          <Card>
            <CardHeader>
              <CardTitle>Emotional Consistency</CardTitle>
              <CardDescription>How consistent your emotional patterns are</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Spiral Stage Consistency</span>
                  <div className="flex items-center gap-2">
                    <Progress value={stageConsistency * 100} className="w-32" />
                    <span className="text-sm font-medium">{(stageConsistency * 100).toFixed(0)}%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span>Sentiment Stability</span>
                  <div className="flex items-center gap-2">
                    <Progress value={75} className="w-32" />
                    <span className="text-sm font-medium">75%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span>Growth Trajectory</span>
                  <div className="flex items-center gap-2">
                    <Progress value={82} className="w-32" />
                    <span className="text-sm font-medium">82%</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="growth" className="space-y-6">
          {/* Growth Metrics */}
          <Card className="bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-emerald-600" />
                Personal Growth Metrics
              </CardTitle>
              <CardDescription>Track your development across key areas</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium">Emotional Intelligence</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Self-Awareness</span>
                      <span>85%</span>
                    </div>
                    <Progress value={85} />
                    <div className="flex justify-between text-sm">
                      <span>Emotional Regulation</span>
                      <span>78%</span>
                    </div>
                    <Progress value={78} />
                    <div className="flex justify-between text-sm">
                      <span>Empathy</span>
                      <span>92%</span>
                    </div>
                    <Progress value={92} />
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="font-medium">Consciousness Development</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Systems Thinking</span>
                      <span>72%</span>
                    </div>
                    <Progress value={72} />
                    <div className="flex justify-between text-sm">
                      <span>Perspective Taking</span>
                      <span>88%</span>
                    </div>
                    <Progress value={88} />
                    <div className="flex justify-between text-sm">
                      <span>Integration</span>
                      <span>65%</span>
                    </div>
                    <Progress value={65} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Growth Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5" />
                Personalized Growth Recommendations
              </CardTitle>
              <CardDescription>AI-generated suggestions for your continued development</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 border-l-4 border-l-blue-500 bg-blue-50 dark:bg-blue-900/20 rounded-r-lg">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Immediate Actions</h4>
                  <ul className="text-blue-800 dark:text-blue-200 space-y-1">
                    <li>• Increase voice journaling frequency to 3x per week</li>
                    <li>• Practice perspective-taking exercises in daily interactions</li>
                    <li>• Explore meditation or mindfulness practices</li>
                  </ul>
                </div>
                <div className="p-4 border-l-4 border-l-green-500 bg-green-50 dark:bg-green-900/20 rounded-r-lg">
                  <h4 className="font-semibold text-green-900 dark:text-green-100 mb-2">Medium-term Goals</h4>
                  <ul className="text-green-800 dark:text-green-200 space-y-1">
                    <li>• Develop systems thinking through complex problem analysis</li>
                    <li>• Join communities aligned with your values</li>
                    <li>• Practice integrating opposing viewpoints</li>
                  </ul>
                </div>
                <div className="p-4 border-l-4 border-l-purple-500 bg-purple-50 dark:bg-purple-900/20 rounded-r-lg">
                  <h4 className="font-semibold text-purple-900 dark:text-purple-100 mb-2">Long-term Development</h4>
                  <ul className="text-purple-800 dark:text-purple-200 space-y-1">
                    <li>• Explore Yellow stage characteristics and integration</li>
                    <li>• Develop leadership skills in complex environments</li>
                    <li>• Cultivate global perspective and holistic thinking</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
