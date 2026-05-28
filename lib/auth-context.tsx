"use client"

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react"
import { getUserByEmail, upsertUser } from "@/lib/api/users"
import { isSupabaseConfigured } from "@/lib/supabase"
import { type User, type UserRole } from "./types"

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string; role?: UserRole }>
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>
  logout: () => void
}

interface RegisterData {
  fullName: string
  email: string
  password: string
  phone: string
  state: string
  district: string
  role: UserRole
}

const SESSION_STORAGE_KEY = "agriauct_session"

const AuthContext = createContext<AuthContextType | undefined>(undefined)


export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!isSupabaseConfigured()) return
    const storedEmail = localStorage.getItem(`${SESSION_STORAGE_KEY}_email`)
    if (!storedEmail) return

    getUserByEmail(storedEmail).then(async (result) => {
      if (!result.data) return
      await upsertUser({
        id: result.data.id,
        name: result.data.fullName,
        email: result.data.email,
        role: result.data.role,
      })
      setUser(result.data)
    })
  }, [])

  const login = useCallback(async (email: string, _password: string) => {
    if (!isSupabaseConfigured()) {
      return { success: false, error: "Supabase is not configured. Check environment variables." }
    }

    setIsLoading(true)
    const result = await getUserByEmail(email)
    setIsLoading(false)

    if (result.error || !result.data) {
      return { success: false, error: result.error ?? "Invalid email or password" }
    }

    // Ensure user row exists (heals sessions created before users table sync)
    await upsertUser({
      id: result.data.id,
      name: result.data.fullName,
      email: result.data.email,
      role: result.data.role,
    })

    setUser(result.data)
    localStorage.setItem(SESSION_STORAGE_KEY, result.data.id)
    localStorage.setItem(`${SESSION_STORAGE_KEY}_email`, result.data.email)
    return { success: true, role: result.data.role }
  }, [])

  const register = useCallback(async (data: RegisterData) => {
    if (!isSupabaseConfigured()) {
      return { success: false, error: "Supabase is not configured. Check environment variables." }
    }

    setIsLoading(true)

    const existing = await getUserByEmail(data.email)
    if (existing.data) {
      setIsLoading(false)
      return { success: false, error: "Email already registered" }
    }

    const saved = await upsertUser({
      id: `${data.role}-${Date.now()}`,
      name: data.fullName,
      email: data.email,
      role: data.role,
    })

    setIsLoading(false)

    if (saved.error || !saved.data) {
      return { success: false, error: saved.error ?? "Registration failed" }
    }

    setUser(saved.data)
    localStorage.setItem(SESSION_STORAGE_KEY, saved.data.id)
    localStorage.setItem(`${SESSION_STORAGE_KEY}_email`, saved.data.email)
    return { success: true }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem(SESSION_STORAGE_KEY)
    localStorage.removeItem(`${SESSION_STORAGE_KEY}_email`)
  }, [])

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
