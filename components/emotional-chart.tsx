"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp } from "lucide-react"

export function EmotionalChart() {
  // Mock data for emotional trends
  const emotionalData = [
    { date: "Jan 1", happiness: 7, anxiety: 3, growth: 6 },
    { date: "Jan 8", happiness: 8, anxiety: 2, growth: 7 },
    { date: "Jan 15", happiness: 6, anxiety: 4, growth: 8 },
    { date: "Jan 22", happiness: 9, anxiety: 2, growth: 9 },
    { date: "Jan 29", happiness: 8, anxiety: 1, growth: 8 },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Emotional Trends
        </CardTitle>
        <CardDescription>Your emotional patterns over the past month</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Simple bar chart representation */}
          <div className="space-y-4">
            {emotionalData.map((data, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{data.date}</span>
                  <span className="text-gray-500">Growth: {data.growth}/10</span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs w-16">Happiness</span>
                    <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${data.happiness * 10}%` }}
                      />
                    </div>
                    <span className="text-xs w-8">{data.happiness}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs w-16">Anxiety</span>
                    <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-red-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${data.anxiety * 10}%` }}
                      />
                    </div>
                    <span className="text-xs w-8">{data.anxiety}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs w-16">Growth</span>
                    <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${data.growth * 10}%` }}
                      />
                    </div>
                    <span className="text-xs w-8">{data.growth}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Insights */}
          <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <h4 className="font-medium text-green-900 dark:text-green-100 mb-2">Positive Trend Detected</h4>
            <p className="text-sm text-green-800 dark:text-green-200">
              Your happiness and growth metrics show consistent improvement over the past month. Anxiety levels are
              decreasing, indicating healthy emotional regulation.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
