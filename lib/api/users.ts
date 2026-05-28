import { getSupabase } from "@/lib/supabase"
import type { User, UserRole } from "@/lib/types"

export type ApiResult<T> =
  | { data: T; error: null }
  | { data: null; error: string }

export async function upsertUser(user: {
  id: string
  name: string
  email: string
  role: UserRole
}): Promise<ApiResult<User>> {
  try {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from("users")
      .upsert(
        {
          id: user.id,
          name: user.name,
          email: user.email.toLowerCase(),
          role: user.role,
        },
        { onConflict: "id" }
      )
      .select()
      .single()

    if (error) return { data: null, error: error.message }

    return {
      data: {
        id: data.id,
        fullName: data.name,
        email: data.email,
        phone: "",
        state: "",
        district: "",
        role: data.role as UserRole,
        createdAt: new Date(data.created_at),
      },
      error: null,
    }
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to save user",
    }
  }
}

export async function getUserByEmail(email: string): Promise<ApiResult<User>> {
  try {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("email", email.toLowerCase())
      .maybeSingle()

    if (error) return { data: null, error: error.message }
    if (!data) return { data: null, error: "User not found" }

    return {
      data: {
        id: data.id,
        fullName: data.name,
        email: data.email,
        phone: "",
        state: "",
        district: "",
        role: data.role as UserRole,
        createdAt: new Date(data.created_at),
      },
      error: null,
    }
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to fetch user",
    }
  }
}

/** Lightweight lookup: returns just the user's name for a given id */
export async function getUserNameById(
  userId: string
): Promise<string | null> {
  if (!userId) return null
  try {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from("users")
      .select("name")
      .eq("id", userId)
      .maybeSingle()

    if (error || !data) return null
    return data.name ?? null
  } catch {
    return null
  }
}
