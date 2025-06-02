"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { AuthPage } from "@/components/auth/auth-page"
import { Dashboard } from "@/components/dashboard"

export default function Home() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  if (!user) {
    return <AuthPage />
  }

  return <Dashboard />
}
