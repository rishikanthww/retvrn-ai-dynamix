"use client"

import { useState, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Mic, Square, Play, Upload } from "lucide-react"

export function VoiceJournal() {
  const [isRecording, setIsRecording] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [transcript, setTranscript] = useState("")
  const [isTranscribing, setIsTranscribing] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const startRecording = () => {
    setIsRecording(true)
    setRecordingTime(0)
    intervalRef.current = setInterval(() => {
      setRecordingTime((prev) => prev + 1)
    }, 1000)
  }

  const stopRecording = () => {
    setIsRecording(false)
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }
    // Simulate transcription
    setIsTranscribing(true)
    setTimeout(() => {
      setTranscript(
        "Today I'm feeling really grateful for the connections I've made recently. There's something powerful about being in community with others who share similar values around sustainability and social justice. I've been thinking about how my perspective has evolved over the past year, and I can see how I'm becoming more inclusive in my thinking while still maintaining my core beliefs about what's important.",
      )
      setIsTranscribing(false)
    }, 3000)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mic className="h-5 w-5" />
            Voice Journal
          </CardTitle>
          <CardDescription>Record your thoughts and let AI transcribe and analyze them</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Recording Interface */}
          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              <Button
                size="lg"
                variant={isRecording ? "destructive" : "default"}
                className={`w-20 h-20 rounded-full ${isRecording ? "animate-pulse" : ""}`}
                onClick={isRecording ? stopRecording : startRecording}
              >
                {isRecording ? <Square className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
              </Button>
              {isRecording && <div className="absolute -inset-2 border-2 border-red-500 rounded-full animate-ping" />}
            </div>

            <div className="text-center">
              <p className="text-2xl font-mono font-bold">{formatTime(recordingTime)}</p>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {isRecording ? "Recording..." : "Tap to start recording"}
              </p>
            </div>
          </div>

          {/* Audio Controls */}
          {recordingTime > 0 && !isRecording && (
            <div className="flex items-center justify-center space-x-4">
              <Button variant="outline" size="sm">
                <Play className="h-4 w-4 mr-2" />
                Play
              </Button>
              <Button variant="outline" size="sm">
                <Upload className="h-4 w-4 mr-2" />
                Save
              </Button>
            </div>
          )}

          {/* Transcription */}
          {isTranscribing && (
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <span className="text-blue-800 dark:text-blue-200">Transcribing your voice entry...</span>
              </div>
            </div>
          )}

          {transcript && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-medium">Transcription</h3>
                <Badge variant="outline">AI Generated</Badge>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-sm leading-relaxed">{transcript}</p>
              </div>
              <Button className="w-full">Save to Journal</Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Previous Voice Entries */}
      <Card>
        <CardHeader>
          <CardTitle>Previous Voice Entries</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center space-x-4 p-4 border rounded-lg">
                <Button variant="outline" size="sm">
                  <Play className="h-4 w-4" />
                </Button>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">January {15 + i}, 2024</span>
                    <span className="text-sm text-gray-500">2:34</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Voice reflection on community connections and personal growth...
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
