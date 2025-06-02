"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { User, Save, CheckCircle, AlertCircle, Target, Calendar, Heart } from "lucide-react"
import { getProfile, createOrUpdateProfile } from "@/app/actions/profile"
import { useAuth } from "@/components/auth/auth-provider"

const spiralStages = [
  {
    name: "Beige",
    color: "bg-amber-100 text-amber-800 border-amber-200",
    description: "Survival",
    fullDescription: "Basic survival instincts, immediate needs, automatic responses",
    characteristics: ["Survival focus", "Instinctual behavior", "Basic needs priority"],
  },
  {
    name: "Purple",
    color: "bg-purple-100 text-purple-800 border-purple-200",
    description: "Tribal",
    fullDescription: "Tribal bonds, traditions, magical thinking, group safety",
    characteristics: ["Community bonds", "Traditions", "Spiritual beliefs", "Group loyalty"],
  },
  {
    name: "Red",
    color: "bg-red-100 text-red-800 border-red-200",
    description: "Power",
    fullDescription: "Self-expression, immediate gratification, power and dominance",
    characteristics: ["Self-expression", "Immediate gratification", "Power seeking", "Impulsive"],
  },
  {
    name: "Blue",
    color: "bg-blue-100 text-blue-800 border-blue-200",
    description: "Order",
    fullDescription: "Rules, discipline, meaning, sacrifice for future reward",
    characteristics: ["Rules & order", "Discipline", "Meaning & purpose", "Future focus"],
  },
  {
    name: "Orange",
    color: "bg-orange-100 text-orange-800 border-orange-200",
    description: "Achievement",
    fullDescription: "Success, competition, material progress, strategic thinking",
    characteristics: ["Success oriented", "Competition", "Material progress", "Strategic thinking"],
  },
  {
    name: "Green",
    color: "bg-green-100 text-green-800 border-green-200",
    description: "Community",
    fullDescription: "Harmony, equality, environmental awareness, consensus",
    characteristics: ["Harmony", "Equality", "Environmental awareness", "Consensus building"],
  },
  {
    name: "Yellow",
    color: "bg-yellow-100 text-yellow-800 border-yellow-200",
    description: "Integration",
    fullDescription: "Systems thinking, flexibility, knowledge integration",
    characteristics: ["Systems thinking", "Flexibility", "Knowledge integration", "Complexity acceptance"],
  },
  {
    name: "Turquoise",
    color: "bg-teal-100 text-teal-800 border-teal-200",
    description: "Holistic",
    fullDescription: "Global perspective, spirituality, life purpose, holistic thinking",
    characteristics: ["Global perspective", "Spirituality", "Life purpose", "Holistic thinking"],
  },
]

export function ProfileSettings() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle")
  const [selectedStage, setSelectedStage] = useState("Green")
  const [formData, setFormData] = useState({
    fullName: "",
    age: "",
    goals: "",
    bio: "",
    location: "",
    occupation: "",
  })

  useEffect(() => {
    if (user) {
      loadProfile()
    }
  }, [user])

  const loadProfile = async () => {
    if (!user) return

    const result = await getProfile(user.id)
    if (result.data) {
      setProfile(result.data)
      setSelectedStage(result.data.current_spiral_stage || "Green")
      setFormData({
        fullName: result.data.full_name || "",
        age: result.data.age?.toString() || "",
        goals: result.data.goals || "",
        bio: result.data.bio || "",
        location: result.data.location || "",
        occupation: result.data.occupation || "",
      })
    } else {
      // Set default values for new profile
      setFormData({
        fullName: user.user_metadata?.full_name || "",
        age: "",
        goals: "",
        bio: "",
        location: "",
        occupation: "",
      })
    }
    setLoading(false)
  }

  const handleSave = async () => {
    if (!user) return

    setSaving(true)
    setSaveStatus("idle")

    const formDataToSend = new FormData()
    formDataToSend.append("userId", user.id)
    formDataToSend.append("fullName", formData.fullName)
    formDataToSend.append("age", formData.age)
    formDataToSend.append("spiralStage", selectedStage)
    formDataToSend.append("goals", formData.goals)
    formDataToSend.append("bio", formData.bio)
    formDataToSend.append("location", formData.location)
    formDataToSend.append("occupation", formData.occupation)

    const result = await createOrUpdateProfile(formDataToSend)

    if (result.success) {
      setSaveStatus("success")
      setProfile(result.profile)
    } else {
      setSaveStatus("error")
    }

    setSaving(false)
  }

  const getStageProgress = (stageName: string) => {
    const stageIndex = spiralStages.findIndex((s) => s.name === stageName)
    return ((stageIndex + 1) / spiralStages.length) * 100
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

  const currentStage = spiralStages.find((s) => s.name === selectedStage)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Profile Settings</h2>
          <p className="text-gray-600 dark:text-gray-300">Manage your personal information and growth tracking</p>
        </div>
        <Button onClick={handleSave} disabled={saving} className="flex items-center gap-2">
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      {/* Save Status */}
      {saveStatus === "success" && (
        <Alert className="border-green-200 bg-green-50 dark:bg-green-900/20">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800 dark:text-green-200">
            Profile updated successfully!
          </AlertDescription>
        </Alert>
      )}

      {saveStatus === "error" && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Failed to update profile. Please try again.</AlertDescription>
        </Alert>
      )}

      {/* Basic Information */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-blue-600" />
            Basic Information
          </CardTitle>
          <CardDescription>Your personal details and contact information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="Enter your full name"
                className="bg-white/80 dark:bg-gray-800/80"
              />
            </div>
            <div>
              <Label htmlFor="age">Age</Label>
              <Input
                id="age"
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                placeholder="Enter your age"
                className="bg-white/80 dark:bg-gray-800/80"
              />
            </div>
            <div>
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="City, Country"
                className="bg-white/80 dark:bg-gray-800/80"
              />
            </div>
            <div>
              <Label htmlFor="occupation">Occupation</Label>
              <Input
                id="occupation"
                value={formData.occupation}
                onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                placeholder="Your profession"
                className="bg-white/80 dark:bg-gray-800/80"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              placeholder="Tell us about yourself..."
              className="bg-white/80 dark:bg-gray-800/80"
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Spiral Dynamics Stage */}
      <Card className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-purple-600" />
            Spiral Dynamics Stage
          </CardTitle>
          <CardDescription>Select your current stage of consciousness development</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Current Stage Display */}
          {currentStage && (
            <div className="p-6 bg-white/60 dark:bg-gray-800/60 rounded-xl border-2 border-purple-200 dark:border-purple-800">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Current Stage: {currentStage.name}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300">{currentStage.fullDescription}</p>
                </div>
                <Badge className={currentStage.color} variant="outline">
                  {currentStage.description}
                </Badge>
              </div>
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Development Progress</span>
                  <span className="text-sm text-gray-500">
                    Stage {spiralStages.findIndex((s) => s.name === selectedStage) + 1} of {spiralStages.length}
                  </span>
                </div>
                <Progress value={getStageProgress(selectedStage)} className="h-3" />
              </div>
              <div>
                <h4 className="font-medium mb-2">Key Characteristics:</h4>
                <div className="flex flex-wrap gap-2">
                  {currentStage.characteristics.map((char, index) => (
                    <Badge key={index} variant="outline" className="bg-white/80 dark:bg-gray-800/80">
                      {char}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Stage Selection */}
          <div>
            <h3 className="font-medium mb-4">Select Your Stage:</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {spiralStages.map((stage) => (
                <Button
                  key={stage.name}
                  variant={selectedStage === stage.name ? "default" : "outline"}
                  className={`h-auto p-4 flex flex-col items-center gap-2 ${
                    selectedStage === stage.name
                      ? `${stage.color} border-2`
                      : "bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700"
                  }`}
                  onClick={() => setSelectedStage(stage.name)}
                >
                  <span className="font-semibold">{stage.name}</span>
                  <span className="text-xs text-center">{stage.description}</span>
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Goals and Aspirations */}
      <Card className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-green-600" />
            Goals and Aspirations
          </CardTitle>
          <CardDescription>What do you hope to achieve with emotional tracking?</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={formData.goals}
            onChange={(e) => setFormData({ ...formData, goals: e.target.value })}
            placeholder="Share your goals for personal growth, emotional awareness, or any specific areas you'd like to focus on..."
            className="bg-white/80 dark:bg-gray-800/80"
            rows={4}
          />
        </CardContent>
      </Card>

      {/* Profile Statistics */}
      <Card className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-amber-600" />
            Profile Statistics
          </CardTitle>
          <CardDescription>Your journey with Emotional Spiral</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-white/60 dark:bg-gray-800/60 rounded-lg">
              <div className="text-2xl font-bold text-amber-600">
                {profile?.created_at
                  ? Math.floor((Date.now() - new Date(profile.created_at).getTime()) / (1000 * 60 * 60 * 24))
                  : 0}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-300">Days with us</div>
            </div>
            <div className="text-center p-4 bg-white/60 dark:bg-gray-800/60 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {spiralStages.findIndex((s) => s.name === selectedStage) + 1}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-300">Current stage level</div>
            </div>
            <div className="text-center p-4 bg-white/60 dark:bg-gray-800/60 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{getStageProgress(selectedStage).toFixed(0)}%</div>
              <div className="text-sm text-gray-600 dark:text-gray-300">Development progress</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
