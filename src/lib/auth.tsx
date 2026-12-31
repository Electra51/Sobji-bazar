'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { useRouter } from '@/i18n/navigation'

import { API_URL, api } from '@/lib/api'
import type { AuthResult, AuthUser } from '@/types/api'

interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<AuthUser>
  register: (
    name: string,
    email: string,
    password: string,
    options?: { seller?: boolean },
  ) => Promise<AuthUser | null>
  logout: () => Promise<void>
  refresh: () => Promise<void>
  googleLogin: (redirect?: string) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  const refresh = useCallback(async () => {
    try {
      const me = await api.get<AuthUser>('/api/v1/auth/me')
      setUser(me)
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const login = useCallback(async (email: string, password: string) => {
    const result = await api.post<AuthResult>('/api/v1/auth/login', {
      email,
      password,
    })

    let loggedInUser = result.user

    try {
      loggedInUser = await api.get<AuthUser>('/api/v1/auth/me')
    } catch {
      // Fall back to the login response if /auth/me is unavailable.
    }

    setUser(loggedInUser)

    return loggedInUser
  }, [])

  const register = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      options?: { seller?: boolean },
    ) => {
      const result = await api.post<AuthResult>('/api/v1/auth/register', {
        name,
        email,
        password,
        ...(options?.seller ? { isSellerApplicant: true } : {}),
      })

      // Registration never signs the user in; they must sign in after
      // verifying their email.
      setUser(null)
      return result.user ?? null
    },
    [],
  )

  const logout = useCallback(async () => {
    try {
      await api.post('/api/v1/auth/logout')
    } catch {
      // Clear the local session even if the API call fails.
    }

    setUser(null)
    router.push('/')
  }, [router])

  const googleLogin = useCallback((redirect = '/account') => {
    window.location.href = `${API_URL}/api/v1/auth/login/google?redirect=${encodeURIComponent(redirect)}`
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, register, logout, refresh, googleLogin }),
    [user, loading, login, register, logout, refresh, googleLogin],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }

  return context
}
