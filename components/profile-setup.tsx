"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Progress } from "@/components/ui/progress"
import { User, ArrowRight, AlertCircle } from "lucide-react"
import { createOrUpdateProfile } from "@/app/actions/profile"
import { useAuth } from "@/components/auth/auth-provider"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface ProfileSetupProps {
  onComplete: () => void
}

export function ProfileSetup({ onComplete }: ProfileSetupProps) {
  const { user } = useAuth()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    spiralStage: "",
    goals: "",
  })

  const spiralStages = [
    {
      value: "purple",
      label: "Purple - Tribal/Magical",
      description: "Community bonds, traditions, spiritual beliefs",
    },
    { value: "red", label: "Red - Power/Impulsive", description: "Self-expression, immediate gratification, power" },
    {
      value: "blue",
      label: "Blue - Order/Purposeful",
      description: "Rules, discipline, meaning, sacrifice for future",
    },
    {
      value: "orange",
      label: "Orange - Achievement/Strategic",
      description: "Success, competition, material progress",
    },
    {
      value: "green",
      label: "Green - Community/Egalitarian",
      description: "Harmony, equality, environmental awareness",
    },
    {
      value: "yellow",
      label: "Yellow - Integration/Flexible",
      description: "Systems thinking, flexibility, knowledge",
    },
    {
      value: "turquoise",
      label: "Turquoise - Holistic/Global",
      description: "Global perspective, spirituality, life purpose",
    },
  ]

  const handleNext = async () => {
    if (step < 3) {
      setStep(step + 1)
    } else {
      // Save profile to Supabase
      if (user) {
        setLoading(true)
        setError("")

        const formDataToSend = new FormData()
        formDataToSend.append("userId", user.id)
        formDataToSend.append("fullName", formData.name)
        formDataToSend.append("age", formData.age)
        formDataToSend.append("spiralStage", formData.spiralStage)
        formDataToSend.append("goals", formData.goals)

        const result = await createOrUpdateProfile(formDataToSend)

        if (result.success) {
          onComplete()
        } else {
          setError(result.error || "Failed to save profile")
        }

        setLoading(false)
      }
    }
  }

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  const progress = (step / 3) * 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-6">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2 text-2xl">
            <User className="h-6 w-6" />
            Welcome to Emotional Spiral
          </CardTitle>
          <CardDescription>Let's set up your profile to personalize your emotional journey</CardDescription>
          <Progress value={progress} className="mt-4" />
        </CardHeader>
        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Basic Information</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter your full name"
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
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Spiral Dynamics Assessment</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Which stage best describes your current worldview and values?
              </p>
              <RadioGroup
                value={formData.spiralStage}
                onValueChange={(value) => setFormData({ ...formData, spiralStage: value })}
              >
                {spiralStages.map((stage) => (
                  <div key={stage.value} className="flex items-start space-x-3 p-3 border rounded-lg">
                    <RadioGroupItem value={stage.value} id={stage.value} className="mt-1" />
                    <div className="flex-1">
                      <Label htmlFor={stage.value} className="font-medium cursor-pointer">
                        {stage.label}
                      </Label>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{stage.description}</p>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Your Goals</h3>
              <div>
                <Label htmlFor="goals">What do you hope to achieve with emotional tracking?</Label>
                <textarea
                  id="goals"
                  className="w-full mt-2 p-3 border rounded-lg resize-none h-32"
                  value={formData.goals}
                  onChange={(e) => setFormData({ ...formData, goals: e.target.value })}
                  placeholder="Share your goals for personal growth, emotional awareness, or any specific areas you'd like to focus on..."
                />
              </div>
            </div>
          )}

          <div className="flex justify-between pt-6">
            <Button variant="outline" onClick={handleBack} disabled={step === 1}>
              Back
            </Button>
            <Button
              onClick={handleNext}
              disabled={
                loading ||
                (step === 1 && (!formData.name || !formData.age)) ||
                (step === 2 && !formData.spiralStage) ||
                (step === 3 && !formData.goals)
              }
              className="flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Saving...
                </>
              ) : (
                <>
                  {step === 3 ? "Complete Setup" : "Next"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
