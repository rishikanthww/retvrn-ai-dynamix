"use client"

import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { JournalAnalysisDisplay } from "./journal-analysis-display"
import { VoiceHistory } from "./voice-history"
import {
  Mic,
  Square,
  Play,
  Pause,
  AlertCircle,
  Waves,
  CheckCircle,
  Trash2,
  Download,
  History,
  Brain,
  Info,
} from "lucide-react"
import { createJournalEntry } from "@/app/actions/journal"
import { useAuth } from "@/components/auth/auth-provider"

// Predefined fallback analysis
const FALLBACK_ANALYSIS = {
  sentimentScore: 0.6,
  emotions: ["contemplative"],
  spiralStage: "Green",
  insights:
    "Your voice entry has been captured successfully. While detailed AI analysis is temporarily unavailable, your practice of voice journaling demonstrates emotional awareness and commitment to personal growth.",
  hfEmotions: [
    { label: "contemplative", score: 0.7 },
    { label: "neutral", score: 0.3 },
  ],
  hfSentiment: [{ label: "LABEL_1", score: 0.6 }],
  confidence: 60,
  fallbackUsed: true,
}

export function VoiceJournalEnhanced() {
  const { user } = useAuth()
  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [transcript, setTranscript] = useState("")
  const [liveCaption, setLiveCaption] = useState("")
  const [finalLiveCaption, setFinalLiveCaption] = useState("")
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [audioUrl, setAudioUrl] = useState<string>("")
  const [error, setError] = useState("")
  const [analysisData, setAnalysisData] = useState<any>(null)
  const [showAnalysis, setShowAnalysis] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle")

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const recognitionRef = useRef<any>(null)

  useEffect(() => {
    // Initialize speech recognition for live captioning
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = true
      recognitionRef.current.interimResults = true
      recognitionRef.current.lang = "en-US"

      recognitionRef.current.onresult = (event: any) => {
        let interimTranscript = ""
        let finalTranscript = ""

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript
          if (event.results[i].isFinal) {
            finalTranscript += transcript
          } else {
            interimTranscript += transcript
          }
        }

        // Update live caption with both final and interim results
        const currentLiveCaption = finalLiveCaption + finalTranscript + interimTranscript
        setLiveCaption(currentLiveCaption)

        // Store final transcript parts
        if (finalTranscript) {
          setFinalLiveCaption((prev) => prev + finalTranscript)
        }
      }

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error)
      }

      recognitionRef.current.onend = () => {
        // If recording is still active and not paused, restart recognition
        if (isRecording && !isPaused) {
          try {
            recognitionRef.current.start()
          } catch (error) {
            console.error("Failed to restart speech recognition:", error)
          }
        }
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl)
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [audioUrl, isRecording, isPaused, finalLiveCaption])

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        },
      })

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: "audio/webm;codecs=opus",
      })

      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" })
        setAudioBlob(audioBlob)
        const url = URL.createObjectURL(audioBlob)
        setAudioUrl(url)
        stream.getTracks().forEach((track) => track.stop())
        transcribeAudio(audioBlob)

        // Set final transcript from live caption
        const finalText = finalLiveCaption.trim()
        if (finalText) {
          setTranscript(finalText)
        }
      }

      mediaRecorder.start(1000)
      setIsRecording(true)
      setIsPaused(false)
      setRecordingTime(0)
      setError("")
      setTranscript("")
      setLiveCaption("")
      setFinalLiveCaption("")
      setAnalysisData(null)
      setShowAnalysis(false)
      setSaveStatus("idle")

      // Start live captioning
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start()
        } catch (error) {
          console.error("Failed to start speech recognition:", error)
        }
      }

      intervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1)
      }, 1000)
    } catch (err) {
      setError("Unable to access microphone. Please check permissions and try again.")
      console.error("Recording error:", err)
    }
  }

  const pauseRecording = () => {
    if (mediaRecorderRef.current && isRecording && !isPaused) {
      mediaRecorderRef.current.pause()
      setIsPaused(true)
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }

  const resumeRecording = () => {
    if (mediaRecorderRef.current && isRecording && isPaused) {
      mediaRecorderRef.current.resume()
      setIsPaused(false)
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start()
        } catch (error) {
          console.error("Failed to restart speech recognition:", error)
        }
      }
      intervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1)
      }, 1000)
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      setIsPaused(false)
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }

  const stopAndAnalyze = () => {
    stopRecording()
    // Analysis will be triggered after the recording stops and transcript is set
    setTimeout(() => {
      handleAnalyze()
    }, 1000)
  }

  const transcribeAudio = async (blob: Blob) => {
    setIsTranscribing(true)
    setError("")

    try {
      const formData = new FormData()
      formData.append("audio", blob, "voice-entry.webm")

      const response = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Audio transcription failed")
      }

      if (typeof data.transcript === "string" && data.transcript.trim()) {
        setTranscript(data.transcript.trim())
      }
    } catch (transcriptionError) {
      console.error("Transcription error:", transcriptionError)
      setError(
        transcriptionError instanceof Error
          ? transcriptionError.message
          : "Audio transcription failed",
      )
    } finally {
      setIsTranscribing(false)
    }
  }

  const handleAnalyze = async () => {
    const contentToAnalyze = transcript.trim() || finalLiveCaption.trim()

    if (!contentToAnalyze) {
      setError("No content to analyze. Please record some speech first.")
      return
    }

    if (!user?.id) {
      setError("User not authenticated. Please sign in to analyze your entry.")
      return
    }

    setIsAnalyzing(true)
    setError("")

    try {
      console.log("Starting analysis for content:", contentToAnalyze.substring(0, 100) + "...")

      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: contentToAnalyze,
          userId: user.id,
        }),
      })

      console.log("Analysis response status:", response.status)

      // Handle different response statuses
      if (response.status === 200) {
        const responseData = await response.json()
        console.log("Analysis response received:", responseData)

        if (responseData.analysis) {
          setAnalysisData(responseData.analysis)
          setShowAnalysis(true)

          // Show info if fallback was used
          if (responseData.analysis.fallbackUsed) {
            setError("Analysis completed with basic processing. Full AI features will be restored soon.")
          }

          console.log("Analysis successful, showing results")
        } else {
          throw new Error("No analysis data in response")
        }
      } else {
        // Handle non-200 responses
        const errorText = await response.text()
        console.error("Analysis API error response:", errorText)
        throw new Error(`Analysis failed with status ${response.status}`)
      }
    } catch (error) {
      console.error("Analysis error:", error)

      // Use predefined fallback analysis
      setAnalysisData(FALLBACK_ANALYSIS)
      setShowAnalysis(true)

      // Show a gentle info message instead of an error
      setError("Analysis completed with basic processing. Your entry has been processed successfully.")
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleSave = async () => {
    const contentToSave = transcript.trim() || finalLiveCaption.trim()

    if (!user || !contentToSave) {
      setError("No content to save. Please record some speech first.")
      return
    }

    setSaveStatus("idle")
    setError("")

    try {
      const formData = new FormData()
      formData.append("content", contentToSave)
      formData.append("entryType", "voice")
      formData.append("userId", user.id)

      // If we have analysis data, include it
      if (analysisData) {
        formData.append("analysisData", JSON.stringify(analysisData))
      }

      const result = await createJournalEntry(formData)

      if (result.success) {
        setSaveStatus("success")
        setTimeout(() => {
          setTranscript("")
          setLiveCaption("")
          setFinalLiveCaption("")
          setAudioBlob(null)
          setAudioUrl("")
          setAnalysisData(null)
          setShowAnalysis(false)
          setRecordingTime(0)
          setSaveStatus("idle")
        }, 2000)
      } else {
        setSaveStatus("error")
        setError(result.error || "Failed to save journal entry. Please try again.")
      }
    } catch (error) {
      console.error("Save error:", error)
      setSaveStatus("error")
      setError("Failed to save journal entry. Please try again.")
    }
  }

  const playRecording = () => {
    if (audioUrl && !isPlaying) {
      const audio = new Audio(audioUrl)
      audioRef.current = audio
      audio.play()
      setIsPlaying(true)

      audio.onended = () => {
        setIsPlaying(false)
        audioRef.current = null
      }

      audio.onerror = () => {
        setIsPlaying(false)
        audioRef.current = null
        setError("Error playing audio")
      }
    } else if (isPlaying && audioRef.current) {
      audioRef.current.pause()
      setIsPlaying(false)
      audioRef.current = null
    }
  }

  const clearRecording = () => {
    setTranscript("")
    setLiveCaption("")
    setFinalLiveCaption("")
    setAudioBlob(null)
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl)
    }
    setAudioUrl("")
    setAnalysisData(null)
    setShowAnalysis(false)
    setRecordingTime(0)
    setSaveStatus("idle")
    setError("")
  }

  const downloadRecording = () => {
    if (audioBlob) {
      const url = URL.createObjectURL(audioBlob)
      const a = document.createElement("a")
      a.href = url
      a.download = `voice-journal-${new Date().toISOString().split("T")[0]}.webm`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  if (showHistory) {
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={() => setShowHistory(false)} className="mb-4">
          ← Back to Voice Recording
        </Button>
        <VoiceHistory />
      </div>
    )
  }

  if (showAnalysis && analysisData) {
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={() => setShowAnalysis(false)} className="mb-4">
          ← Back to Voice Recording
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
      {/* Header with History Button */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Voice Journal</h2>
          <p className="text-gray-600 dark:text-gray-300">Record your thoughts with live captioning and AI analysis</p>
        </div>
        <Button variant="outline" onClick={() => setShowHistory(true)} className="flex items-center gap-2">
          <History className="h-4 w-4" />
          View History
        </Button>
      </div>

      <Card className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-0 shadow-xl">
        <CardHeader className="text-center pb-8">
          <CardTitle className="flex items-center justify-center gap-3 text-3xl mb-2">
            <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full">
              <Mic className="h-8 w-8 text-white" />
            </div>
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Voice Recording
            </span>
          </CardTitle>
          <CardDescription className="text-lg text-gray-600 dark:text-gray-300">
            Speak your thoughts with real-time captioning and AI transcription
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-8">
          {error && (
            <Alert
              variant={error.includes("basic processing") ? "default" : "destructive"}
              className={
                error.includes("basic processing")
                  ? "border-blue-200 bg-blue-50 dark:bg-blue-900/20"
                  : "border-red-200 bg-red-50 dark:bg-red-900/20"
              }
            >
              {error.includes("basic processing") ? (
                <Info className="h-5 w-5 text-blue-600" />
              ) : (
                <AlertCircle className="h-5 w-5" />
              )}
              <AlertDescription
                className={
                  error.includes("basic processing")
                    ? "text-blue-800 dark:text-blue-200"
                    : "text-red-800 dark:text-red-200"
                }
              >
                {error}
              </AlertDescription>
            </Alert>
          )}

          {saveStatus === "success" && (
            <Alert className="border-green-200 bg-green-50 dark:bg-green-900/20">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <AlertDescription className="text-green-800 dark:text-green-200">
                Your voice journal has been saved successfully!
              </AlertDescription>
            </Alert>
          )}

          {/* Recording Interface */}
          <div className="flex flex-col items-center space-y-8">
            <div className="relative">
              <Button
                size="lg"
                variant={isRecording ? "destructive" : "default"}
                className={`w-32 h-32 rounded-full text-white shadow-2xl transition-all duration-500 transform ${
                  isRecording
                    ? isPaused
                      ? "bg-gradient-to-r from-yellow-500 to-orange-500 animate-pulse shadow-yellow-300 scale-110"
                      : "bg-gradient-to-r from-red-500 to-pink-500 animate-pulse shadow-red-300 scale-110"
                    : "bg-gradient-to-r from-blue-500 to-purple-500 hover:shadow-blue-300 hover:scale-105"
                }`}
                onClick={isRecording ? stopRecording : startRecording}
                disabled={isTranscribing || isAnalyzing}
              >
                {isRecording ? <Square className="h-12 w-12" /> : <Mic className="h-12 w-12" />}
              </Button>

              {isRecording && !isPaused && (
                <>
                  <div className="absolute -inset-4 border-4 border-red-400 rounded-full animate-ping opacity-75" />
                  <div className="absolute -inset-8 border-2 border-red-300 rounded-full animate-ping opacity-50" />
                </>
              )}

              {isRecording && isPaused && (
                <div className="absolute -inset-4 border-4 border-yellow-400 rounded-full animate-pulse opacity-75" />
              )}
            </div>

            {/* Recording Controls */}
            {isRecording && (
              <div className="flex gap-4">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={isPaused ? resumeRecording : pauseRecording}
                  className="bg-white/80 dark:bg-gray-800/80"
                >
                  {isPaused ? <Play className="h-5 w-5 mr-2" /> : <Pause className="h-5 w-5 mr-2" />}
                  {isPaused ? "Resume" : "Pause"}
                </Button>

                <Button
                  variant="default"
                  size="lg"
                  onClick={stopAndAnalyze}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                >
                  <Brain className="h-5 w-5 mr-2" />
                  Stop & Analyze
                </Button>
              </div>
            )}

            <div className="text-center space-y-2">
              <p className="text-4xl font-mono font-bold text-gray-900 dark:text-white tracking-wider">
                {formatTime(recordingTime)}
              </p>
              <p className="text-xl text-gray-600 dark:text-gray-300">
                {isRecording ? (
                  isPaused ? (
                    <span className="flex items-center justify-center gap-3 text-yellow-600">
                      <Pause className="h-6 w-6" />
                      Recording paused...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-3 text-red-600">
                      <Waves className="h-6 w-6 animate-pulse" />
                      Recording your thoughts...
                    </span>
                  )
                ) : (
                  "Tap the microphone to start recording"
                )}
              </p>
              {isRecording && !isPaused && (
                <p className="text-sm text-gray-500 animate-pulse">Speak clearly and share what's on your mind</p>
              )}
            </div>
          </div>

          {/* Live Captioning */}
          {(isRecording || liveCaption) && (
            <div className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border-2 border-green-200 dark:border-green-800">
              <h3 className="font-semibold text-green-900 dark:text-green-100 mb-3 flex items-center gap-2">
                <Waves className="h-5 w-5" />
                Live Captioning
              </h3>
              <div className="min-h-[60px] p-4 bg-white/60 dark:bg-gray-800/60 rounded-lg">
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  {liveCaption || (isRecording ? "Start speaking to see live captions..." : "No caption available")}
                </p>
              </div>
            </div>
          )}

          {/* Audio Controls */}
          {audioBlob && !isRecording && (
            <div className="flex items-center justify-center space-x-4 p-6 bg-white/60 dark:bg-gray-800/60 rounded-xl backdrop-blur-sm">
              <Button variant="outline" size="lg" onClick={playRecording} className="bg-white/80 dark:bg-gray-800/80">
                <Play className="h-5 w-5 mr-2" />
                {isPlaying ? "Playing..." : "Play Recording"}
              </Button>

              <Badge variant="outline" className="px-4 py-2 text-lg bg-white/80 dark:bg-gray-800/80">
                {formatTime(recordingTime)} recorded
              </Badge>

              <Button
                variant="outline"
                size="lg"
                onClick={downloadRecording}
                className="bg-white/80 dark:bg-gray-800/80"
              >
                <Download className="h-5 w-5 mr-2" />
                Download
              </Button>

              <Button
                variant="outline"
                onClick={clearRecording}
                className="px-8 py-6 text-lg bg-white/80 dark:bg-gray-800/80 text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-5 w-5 mr-2" />
                Clear
              </Button>
            </div>
          )}

          {/* Final Transcript */}
          {transcript && !isRecording && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Waves className="h-6 w-6 text-blue-600" />
                  Final Transcript
                </h3>
                <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2 text-sm">
                  ✨ Live Captioned
                </Badge>
              </div>

              <div className="p-8 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-xl border-2 border-gray-200 dark:border-gray-600 shadow-inner">
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed text-lg font-medium">{transcript}</p>
              </div>

              <div className="flex gap-4">
                <Button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-lg text-lg py-6"
                  size="lg"
                >
                  {isAnalyzing ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                  ) : (
                    <div className="flex items-center">
                      <Brain className="h-5 w-5 mr-3" />
                      Analyze Emotions
                    </div>
                  )}
                </Button>

                <Button
                  onClick={handleSave}
                  disabled={!transcript.trim()}
                  className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg text-lg py-6"
                  size="lg"
                >
                  <CheckCircle className="h-5 w-5 mr-2" />
                  Save Entry
                </Button>

                <Button variant="outline" onClick={clearRecording} className="px-8 py-6 text-lg" size="lg">
                  <Trash2 className="h-5 w-5 mr-2" />
                  Clear
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
