"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/components/auth/auth-provider"
import { getProfile } from "@/app/actions/profile"
import { getJournalEntries } from "@/app/actions/journal"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { JournalEntryEnhanced } from "./journal-entry-enhanced"
import { ProfileSetup } from "./profile-setup"
import { ProfileSettings } from "./profile-settings"
import { AnalysisDashboard } from "./analysis-dashboard"
import { BookOpen, TrendingUp, Mic, Calendar, Heart, Brain, Target } from "lucide-react"
import { EnhancedEmotionalChart } from "./enhanced-emotional-chart"
import { VoiceJournalEnhanced } from "./voice-journal-enhanced"

const spiralStages = [
  { name: "Beige", color: "bg-amber-100 text-amber-800", description: "Survival" },
  { name: "Purple", color: "bg-purple-100 text-purple-800", description: "Tribal" },
  { name: "Red", color: "bg-red-100 text-red-800", description: "Power" },
  { name: "Blue", color: "bg-blue-100 text-blue-800", description: "Order" },
  { name: "Orange", color: "bg-orange-100 text-orange-800", description: "Achievement" },
  { name: "Green", color: "bg-green-100 text-green-800", description: "Community" },
  { name: "Yellow", color: "bg-yellow-100 text-yellow-800", description: "Integration" },
  { name: "Turquoise", color: "bg-teal-100 text-teal-800", description: "Holistic" },
]

function getConsecutiveEntryStreak(entries: any[]) {
  const entryDates = new Set(
    entries.map((entry) => new Date(entry.created_at).toISOString().slice(0, 10)),
  )

  const today = new Date()
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate())

  if (!entryDates.has(cursor.toISOString().slice(0, 10))) {
    cursor.setDate(cursor.getDate() - 1)
  }

  let streak = 0
  while (entryDates.has(cursor.toISOString().slice(0, 10))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }

  return streak
}

export function Dashboard() {
  const { user, signOut } = useAuth()
  const [profile, setProfile] = useState<any>(null)
  const [journalEntries, setJournalEntries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [currentStage, setCurrentStage] = useState("Green")
  const [profileComplete, setProfileComplete] = useState(false)
  const [activeTab, setActiveTab] = useState("overview")

  useEffect(() => {
    if (user) {
      loadUserData()
    }
  }, [user])

  const loadUserData = async () => {
    if (!user) return

    try {
      const [profileResult, entriesResult] = await Promise.all([getProfile(user.id), getJournalEntries(user.id)])

      if (profileResult.data) {
        setProfile(profileResult.data)
        setCurrentStage(profileResult.data.current_spiral_stage || "Green")
        setProfileComplete(true)
      } else {
        setProfileComplete(false)
      }

      if (entriesResult.data) {
        setJournalEntries(entriesResult.data)
      }
    } catch (error) {
      console.error("Error loading user data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-green-50 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Loading your emotional journey...</p>
        </div>
      </div>
    )
  }

  if (!profileComplete) {
    return (
      <ProfileSetup
        onComplete={() => {
          setProfileComplete(true)
          loadUserData()
        }}
      />
    )
  }

  const headerSection = (
    <div className="mb-8 flex justify-between items-center">
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
          Welcome back, {profile?.full_name || user?.email?.split("@")[0]}
        </h1>
        <p className="text-gray-600 dark:text-gray-300">Track your emotional journey through Spiral Dynamics</p>
      </div>
      <Button variant="outline" onClick={signOut} className="hover:bg-red-50 hover:text-red-600 hover:border-red-200">
        Sign Out
      </Button>
    </div>
  )

  const recentEntries = journalEntries.slice(0, 3).map((entry) => ({
    id: entry.id,
    date: new Date(entry.created_at).toLocaleDateString(),
    type: entry.entry_type,
    preview: entry.content.substring(0, 100) + "...",
    emotion:
      entry.emotional_analyses?.[0]?.emotions?.openai?.[0] ||
      entry.emotional_analyses?.[0]?.emotions?.huggingface?.[0]?.label ||
      "Unknown",
  }))

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto p-6">
        {headerSection}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
            <TabsTrigger value="overview" className="data-[state=active]:bg-blue-500 data-[state=active]:text-white">
              Overview
            </TabsTrigger>
            <TabsTrigger value="journal" className="data-[state=active]:bg-green-500 data-[state=active]:text-white">
              Journal
            </TabsTrigger>
            <TabsTrigger value="voice" className="data-[state=active]:bg-purple-500 data-[state=active]:text-white">
              Voice
            </TabsTrigger>
            <TabsTrigger value="analysis" className="data-[state=active]:bg-indigo-500 data-[state=active]:text-white">
              Analysis
            </TabsTrigger>
            <TabsTrigger value="profile" className="data-[state=active]:bg-amber-500 data-[state=active]:text-white">
              Profile
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Current Stage Card */}
            <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-blue-600" />
                  Current Spiral Dynamics Stage
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <Badge className={spiralStages.find((s) => s.name === currentStage)?.color + " text-lg px-4 py-2"}>
                      {currentStage} - {spiralStages.find((s) => s.name === currentStage)?.description}
                    </Badge>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
                      You're currently operating from the {currentStage} stage of consciousness
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-blue-600">
                      Stage {spiralStages.findIndex((s) => s.name === currentStage) + 1}/8
                    </p>
                    <Progress
                      value={((spiralStages.findIndex((s) => s.name === currentStage) + 1) / spiralStages.length) * 100}
                      className="w-32 mt-2"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-0 shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-green-700 dark:text-green-300">
                    Journal Entries
                  </CardTitle>
                  <BookOpen className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-800 dark:text-green-200">{journalEntries.length}</div>
                  <p className="text-xs text-green-600 dark:text-green-400">
                    +
                    {
                      journalEntries.filter(
                        (e) => new Date(e.created_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
                      ).length
                    }{" "}
                    this week
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border-0 shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-purple-700 dark:text-purple-300">
                    Analyzed Entries
                  </CardTitle>
                  <TrendingUp className="h-4 w-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-800 dark:text-purple-200">
                    {journalEntries.filter((entry) => entry.emotional_analyses?.length > 0).length}
                  </div>
                  <p className="text-xs text-purple-600 dark:text-purple-400">with emotional analysis</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border-0 shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-amber-700 dark:text-amber-300">Streak</CardTitle>
                  <Calendar className="h-4 w-4 text-amber-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-amber-800 dark:text-amber-200">
                    {getConsecutiveEntryStreak(journalEntries)} days
                  </div>
                  <p className="text-xs text-amber-600 dark:text-amber-400">consecutive journal streak</p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Entries */}
            <Card className="bg-gradient-to-r from-gray-50 to-slate-50 dark:from-gray-800/50 dark:to-slate-800/50 border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Recent Journal Entries</CardTitle>
                <CardDescription>Your latest emotional reflections</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentEntries.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-start space-x-4 p-4 bg-white/60 dark:bg-gray-700/60 border rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="flex-shrink-0">
                        {entry.type === "voice" ? (
                          <Mic className="h-5 w-5 text-blue-500" />
                        ) : entry.type === "ai_assisted" ? (
                          <Brain className="h-5 w-5 text-purple-500" />
                        ) : (
                          <BookOpen className="h-5 w-5 text-green-500" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{entry.date}</p>
                          <Badge variant="outline" className="flex items-center gap-1">
                            <Heart className="h-3 w-3" />
                            {entry.emotion}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{entry.preview}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Emotional Chart */}
            <EnhancedEmotionalChart />
          </TabsContent>

          <TabsContent value="journal">
            <JournalEntryEnhanced />
          </TabsContent>

          <TabsContent value="voice">
            <VoiceJournalEnhanced />
          </TabsContent>

          <TabsContent value="analysis">
            <AnalysisDashboard />
          </TabsContent>

          <TabsContent value="profile">
            <ProfileSettings />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
