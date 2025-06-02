"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, Brain, Save, Sparkles } from "lucide-react"
import { createJournalEntry } from "@/app/actions/journal"
import { useAuth } from "@/components/auth/auth-provider"

export function JournalEntry() {
  const { user } = useAuth()
  const [entry, setEntry] = useState("")
  const [entryType, setEntryType] = useState("free")
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const aiPrompts = [
    "What emotions am I experiencing right now, and what might be causing them?",
    "How have my relationships evolved recently, and what does this tell me about my growth?",
    "What challenges am I facing, and how can I approach them from my current stage of development?",
    "What patterns do I notice in my thinking and behavior lately?",
    "How can I integrate different perspectives while staying true to my values?",
  ]

  const handleSave = async () => {
    if (!user || !entry.trim()) return

    setIsAnalyzing(true)

    const formData = new FormData()
    formData.append("content", entry)
    formData.append("entryType", entryType === "guided" ? "ai_assisted" : "text")
    formData.append("userId", user.id)

    const result = await createJournalEntry(formData)

    if (result.success) {
      setEntry("")
      // Show success message or redirect
    }

    setIsAnalyzing(false)
  }

  const handleAIPrompt = (prompt: string) => {
    setEntry((prev) => prev + (prev ? "\n\n" : "") + prompt + "\n\n")
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            New Journal Entry
          </CardTitle>
          <CardDescription>Express your thoughts and emotions. AI will help analyze your growth.</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={entryType} onValueChange={setEntryType} className="space-y-4">
            <TabsList>
              <TabsTrigger value="free">Free Writing</TabsTrigger>
              <TabsTrigger value="guided">AI-Guided</TabsTrigger>
            </TabsList>

            <TabsContent value="free" className="space-y-4">
              <Textarea
                placeholder="What's on your mind today? How are you feeling? What insights have you gained?"
                value={entry}
                onChange={(e) => setEntry(e.target.value)}
                className="min-h-[300px] resize-none"
              />
            </TabsContent>

            <TabsContent value="guided" className="space-y-4">
              <div className="space-y-3">
                <h3 className="font-medium flex items-center gap-2">
                  <Brain className="h-4 w-4" />
                  AI-Suggested Prompts
                </h3>
                <div className="grid gap-2">
                  {aiPrompts.map((prompt, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      className="text-left h-auto p-3 justify-start"
                      onClick={() => handleAIPrompt(prompt)}
                    >
                      <Sparkles className="h-4 w-4 mr-2 flex-shrink-0" />
                      {prompt}
                    </Button>
                  ))}
                </div>
              </div>

              <Textarea
                placeholder="Your reflection will appear here as you select prompts above, or start writing freely..."
                value={entry}
                onChange={(e) => setEntry(e.target.value)}
                className="min-h-[300px] resize-none"
              />
            </TabsContent>

            <div className="flex items-center justify-between pt-4">
              <div className="flex items-center gap-2">
                <Badge variant="outline">{entry.length} characters</Badge>
                <Badge variant="outline">~{Math.ceil(entry.split(" ").length / 200)} min read</Badge>
              </div>

              <Button onClick={handleSave} disabled={!entry.trim() || isAnalyzing} className="flex items-center gap-2">
                <Save className="h-4 w-4" />
                {isAnalyzing ? "Analyzing..." : "Save & Analyze"}
              </Button>
            </div>
          </Tabs>
        </CardContent>
      </Card>

      {/* Previous Entries */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Entries</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">January {15 + i}, 2024</span>
                  <Badge variant="outline">Contemplative</Badge>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
                  Today I reflected on my relationships and how they shape my worldview. I'm noticing more empathy and
                  understanding in my interactions...
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
