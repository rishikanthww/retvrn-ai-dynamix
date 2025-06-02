"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { BookOpen, Brain, Save, Sparkles, CheckCircle, AlertCircle, PenTool } from "lucide-react"
import { createJournalEntry, getJournalEntries } from "@/app/actions/journal"
import { useAuth } from "@/components/auth/auth-provider"
import { JournalAnalysisDisplay } from "./journal-analysis-display"
import { JournalHistory } from "./journal-history"
import { StylishPrompts } from "./stylish-prompts"

export function JournalEntryEnhanced() {
  const { user } = useAuth()
  const [entry, setEntry] = useState("")
  const [entryType, setEntryType] = useState("free")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [recentEntries, setRecentEntries] = useState<any[]>([])
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle")
  const [showAnalysis, setShowAnalysis] = useState(false)
  const [analysisData, setAnalysisData] = useState<any>(null)
  const [activeView, setActiveView] = useState<"create" | "history">("create")
  const [error, setError] = useState("")

  useEffect(() => {
    if (user) {
      loadRecentEntries()
    }
  }, [user])

  const loadRecentEntries = async () => {
    if (!user) return

    const result = await getJournalEntries(user.id)
    if (result.data) {
      setRecentEntries(result.data.slice(0, 5))
    }
  }

  const handleAnalyze = async () => {
    if (!entry.trim()) return

    setIsAnalyzing(true)
    setError("")

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: entry,
          userId: user?.id,
        }),
      })

      if (response.ok) {
        const { analysis } = await response.json()
        setAnalysisData(analysis)
        setShowAnalysis(true)
      } else {
        throw new Error("Analysis failed")
      }
    } catch (error) {
      console.error("Analysis error:", error)
      setError("Failed to analyze text. Please try again.")
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleSave = async () => {
    if (!user || !entry.trim()) return

    setIsAnalyzing(true)
    setSaveStatus("idle")

    const formData = new FormData()
    formData.append("content", entry)
    formData.append("entryType", entryType === "guided" ? "ai_assisted" : "text")
    formData.append("userId", user.id)

    // If we have analysis data, include it
    if (analysisData) {
      formData.append("analysisData", JSON.stringify(analysisData))
    }

    const result = await createJournalEntry(formData)

    if (result.success) {
      setEntry("")
      setSaveStatus("success")
      setAnalysisData(null)
      setShowAnalysis(false)
      loadRecentEntries()
    } else {
      setSaveStatus("error")
    }

    setIsAnalyzing(false)
  }

  const handlePromptSelect = (prompt: string) => {
    setEntry((prev) => prev + (prev ? "\n\n" : "") + prompt + "\n\n")
  }

  if (activeView === "history") {
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={() => setActiveView("create")} className="mb-4">
          ← Back to Journal
        </Button>
        <JournalHistory />
      </div>
    )
  }

  if (showAnalysis && analysisData) {
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={() => setShowAnalysis(false)} className="mb-4">
          ← Back to Journal
        </Button>
        <JournalAnalysisDisplay
          analysis={analysisData}
          onSave={handleSave}
          isSaving={saveStatus === "success"}
          isSaved={saveStatus === "success"}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Text Journal</h2>
          <p className="text-gray-600 dark:text-gray-300">Express your thoughts and get AI analysis</p>
        </div>
        <Button variant="outline" onClick={() => setActiveView("history")} className="flex items-center gap-2">
          <BookOpen className="h-4 w-4" />
          View History
        </Button>
      </div>

      <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <PenTool className="h-6 w-6 text-indigo-600" />
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              New Journal Entry
            </span>
          </CardTitle>
          <CardDescription className="text-lg">
            Express your thoughts and emotions. AI will help analyze your growth.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {saveStatus === "success" && (
            <Alert className="mb-4 border-green-200 bg-green-50 dark:bg-green-900/20">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800 dark:text-green-200">
                Your journal entry has been saved successfully!
              </AlertDescription>
            </Alert>
          )}

          <Tabs value={entryType} onValueChange={setEntryType} className="space-y-4">
            <TabsList className="grid w-full grid-cols-2 bg-white/50 dark:bg-gray-800/50">
              <TabsTrigger
                value="free"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-500 data-[state=active]:text-white"
              >
                Free Writing
              </TabsTrigger>
              <TabsTrigger
                value="guided"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white"
              >
                AI-Guided
              </TabsTrigger>
            </TabsList>

            <TabsContent value="free" className="space-y-4">
              <div className="relative">
                <Textarea
                  placeholder="What's on your mind today? How are you feeling? What insights have you gained? Let your thoughts flow freely..."
                  value={entry}
                  onChange={(e) => setEntry(e.target.value)}
                  className="min-h-[300px] resize-none bg-white/70 dark:bg-gray-800/70 border-2 border-indigo-200 dark:border-indigo-800 focus:border-indigo-400 dark:focus:border-indigo-600"
                />
                {entry.length === 0 && (
                  <div className="absolute top-4 right-4 text-indigo-400">
                    <Sparkles className="h-5 w-5" />
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="guided" className="space-y-6">
              <StylishPrompts onPromptSelect={handlePromptSelect} />

              <div className="relative">
                <Textarea
                  placeholder="Your reflection will appear here as you select prompts above, or start writing freely..."
                  value={entry}
                  onChange={(e) => setEntry(e.target.value)}
                  className="min-h-[300px] resize-none bg-white/70 dark:bg-gray-800/70 border-2 border-purple-200 dark:border-purple-800 focus:border-purple-400 dark:focus:border-purple-600"
                />
                {entry.length === 0 && (
                  <div className="absolute top-4 right-4 text-purple-400">
                    <Brain className="h-5 w-5" />
                  </div>
                )}
              </div>
            </TabsContent>

            <div className="flex items-center justify-between pt-6 bg-white/30 dark:bg-gray-800/30 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="bg-white/80 dark:bg-gray-800/80">
                  {entry.length} characters
                </Badge>
                <Badge variant="outline" className="bg-white/80 dark:bg-gray-800/80">
                  ~{Math.ceil(entry.split(" ").length / 200)} min read
                </Badge>
              </div>

              <div className="flex gap-4">
                <Button
                  onClick={handleAnalyze}
                  disabled={!entry.trim() || isAnalyzing}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-lg"
                  size="lg"
                >
                  {isAnalyzing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Brain className="h-4 w-4 mr-2" />
                      Analyze
                    </>
                  )}
                </Button>

                <Button
                  onClick={handleSave}
                  disabled={!entry.trim() || isAnalyzing}
                  className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg"
                  size="lg"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save
                </Button>
              </div>
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
