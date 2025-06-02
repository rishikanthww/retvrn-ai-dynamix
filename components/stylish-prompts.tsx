"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Sparkles, Heart, Brain, Target, Compass, Lightbulb } from "lucide-react"

interface StylishPromptsProps {
  onPromptSelect: (prompt: string) => void
}

export function StylishPrompts({ onPromptSelect }: StylishPromptsProps) {
  const prompts = [
    {
      id: 1,
      icon: Heart,
      title: "Emotional Check-In",
      prompt: "What emotions am I experiencing right now, and what might be causing them?",
      description: "Explore your current emotional landscape",
      gradient: "from-pink-500 to-rose-500",
      bgColor: "bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-900/20 dark:to-rose-900/20",
      iconColor: "text-pink-600",
    },
    {
      id: 2,
      icon: Compass,
      title: "Relationship Reflection",
      prompt: "How have my relationships evolved recently, and what does this tell me about my growth?",
      description: "Discover patterns in your connections",
      gradient: "from-blue-500 to-cyan-500",
      bgColor: "bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20",
      iconColor: "text-blue-600",
    },
    {
      id: 3,
      icon: Target,
      title: "Challenge Navigator",
      prompt: "What challenges am I facing, and how can I approach them from my current stage of development?",
      description: "Transform obstacles into opportunities",
      gradient: "from-purple-500 to-indigo-500",
      bgColor: "bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20",
      iconColor: "text-purple-600",
    },
    {
      id: 4,
      icon: Brain,
      title: "Pattern Recognition",
      prompt: "What patterns do I notice in my thinking and behavior lately?",
      description: "Uncover hidden behavioral insights",
      gradient: "from-emerald-500 to-teal-500",
      bgColor: "bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20",
      iconColor: "text-emerald-600",
    },
    {
      id: 5,
      icon: Lightbulb,
      title: "Integration Journey",
      prompt: "How can I integrate different perspectives while staying true to my values?",
      description: "Balance growth with authenticity",
      gradient: "from-amber-500 to-orange-500",
      bgColor: "bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20",
      iconColor: "text-amber-600",
    },
    {
      id: 6,
      icon: Sparkles,
      title: "Gratitude & Growth",
      prompt: "What am I most grateful for today, and how has it contributed to my personal evolution?",
      description: "Celebrate progress and abundance",
      gradient: "from-violet-500 to-purple-500",
      bgColor: "bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20",
      iconColor: "text-violet-600",
    },
  ]

  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
          ✨ Guided Reflection Prompts
        </h3>
        <p className="text-gray-600 dark:text-gray-300">Choose a prompt to spark deeper self-discovery</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {prompts.map((promptItem) => {
          const IconComponent = promptItem.icon
          return (
            <Card
              key={promptItem.id}
              className={`${promptItem.bgColor} border-0 hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer group`}
              onClick={() => onPromptSelect(promptItem.prompt)}
            >
              <div className="p-6">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-full bg-white/80 dark:bg-gray-800/80 shadow-sm`}>
                    <IconComponent className={`h-6 w-6 ${promptItem.iconColor}`} />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-1 group-hover:text-gray-700 dark:group-hover:text-gray-200">
                      {promptItem.title}
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{promptItem.description}</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300 italic line-clamp-2">
                      "{promptItem.prompt}"
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex justify-end">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
                  >
                    <Sparkles className="h-4 w-4 mr-1" />
                    Use Prompt
                  </Button>
                </div>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
