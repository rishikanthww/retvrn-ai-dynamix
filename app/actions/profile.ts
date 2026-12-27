"use server"

import { getSupabaseServer } from "@/lib/supabase-server"
import { revalidatePath } from "next/cache"

export async function createOrUpdateProfile(formData: FormData) {
  const supabaseServer = await getSupabaseServer()
  const {
    data: { user },
  } = await supabaseServer.auth.getUser()
  if (!user) return { error: "Authentication required" }

  const userId = user.id
  const fullName = formData.get("fullName") as string
  const age = formData.get("age") as string
  const spiralStage = formData.get("spiralStage") as string
  const goals = formData.get("goals") as string
  const bio = formData.get("bio") as string
  const location = formData.get("location") as string
  const occupation = formData.get("occupation") as string

  if (!userId) {
    return { error: "User ID is required" }
  }

  try {
    // Parse age safely
    const ageNumber = age ? Number.parseInt(age, 10) : null

    // First, try to get existing profile
    const { data: existingProfile } = await supabaseServer.from("profiles").select("id").eq("id", userId).single()

    const profileData = {
      full_name: fullName || null,
      age: ageNumber,
      current_spiral_stage: spiralStage || null,
      goals: goals || null,
      bio: bio || null,
      location: location || null,
      occupation: occupation || null,
    }

    let result

    if (existingProfile) {
      // Update existing profile
      result = await supabaseServer.from("profiles").update(profileData).eq("id", userId).select().single()
    } else {
      // Insert new profile
      result = await supabaseServer
        .from("profiles")
        .insert({
          id: userId,
          ...profileData,
        })
        .select()
        .single()
    }

    if (result.error) throw result.error

    revalidatePath("/")
    return { success: true, profile: result.data }
  } catch (error) {
    console.error("Profile update error:", error)
    return { error: "Failed to update profile. Please try again." }
  }
}

export async function getProfile(userId: string) {
  const supabaseServer = await getSupabaseServer()
  const {
    data: { user },
  } = await supabaseServer.auth.getUser()
  if (!user) return { error: "Authentication required", data: null }
  if (userId !== user.id) return { error: "Authentication mismatch", data: null }
  try {
    const { data, error } = await supabaseServer.from("profiles").select("*").eq("id", userId).single()

    if (error && error.code !== "PGRST116") {
      throw error
    }

    return { data }
  } catch (error) {
    console.error("Get profile error:", error)
    return { error: "Failed to fetch profile" }
  }
}
