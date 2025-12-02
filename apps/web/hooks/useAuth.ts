'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'

interface User {
  id: string
  email: string
  name: string
  avatar?: string
  plan: 'free' | 'pro' | 'enterprise'
  createdAt: string
  updatedAt: string
}

interface AuthState {
  user: User | null
  loading: boolean
  error: string | null
  isAuthenticated: boolean
}

interface UseAuthReturn {
  user: User | null
  loading: boolean
  error: string | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<boolean>
  signup: (name: string, email: string, password: string) => Promise<boolean>
  logout: () => Promise<void>
  refresh: () => Promise<void>
  updateUser: (updates: Partial<User>) => Promise<boolean>
}

export function useAuth(): UseAuthReturn {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    error: null,
    isAuthenticated: false
  })

  const router = useRouter()

  const fetchUser = useCallback(async () => {
    try {
      const response = await fetch('/api/auth/me', {
        credentials: 'include'
      })

      if (response.ok) {
        const user = await response.json()
        setState({
          user,
          loading: false,
          error: null,
          isAuthenticated: true
        })
      } else if (response.status === 401) {
        setState({
          user: null,
          loading: false,
          error: null,
          isAuthenticated: false
        })
      } else {
        throw new Error('Failed to fetch user')
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Authentication error',
        isAuthenticated: false
      }))
    }
  }, [])

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    setState(prev => ({ ...prev, loading: true, error: null }))

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password }),
        credentials: 'include'
      })

      if (response.ok) {
        await fetchUser()
        return true
      } else {
        const errorData = await response.json()
        setState(prev => ({
          ...prev,
          loading: false,
          error: errorData.message || 'Login failed'
        }))
        return false
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Login failed'
      }))
      return false
    }
  }, [fetchUser])

  const signup = useCallback(async (name: string, email: string, password: string): Promise<boolean> => {
    setState(prev => ({ ...prev, loading: true, error: null }))

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email, password }),
        credentials: 'include'
      })

      if (response.ok) {
        await fetchUser()
        return true
      } else {
        const errorData = await response.json()
        setState(prev => ({
          ...prev,
          loading: false,
          error: errorData.message || 'Signup failed'
        }))
        return false
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Signup failed'
      }))
      return false
    }
  }, [fetchUser])

  const logout = useCallback(async (): Promise<void> => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      })
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setState({
        user: null,
        loading: false,
        error: null,
        isAuthenticated: false
      })
      router.push('/login')
    }
  }, [router])

  const refresh = useCallback(async (): Promise<void> => {
    await fetchUser()
  }, [fetchUser])

  const updateUser = useCallback(async (updates: Partial<User>): Promise<boolean> => {
    if (!state.user) return false

    try {
      const response = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updates),
        credentials: 'include'
      })

      if (response.ok) {
        const updatedUser = await response.json()
        setState(prev => ({
          ...prev,
          user: updatedUser
        }))
        return true
      } else {
        throw new Error('Failed to update user')
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Update failed'
      }))
      return false
    }
  }, [state.user])

  useEffect(() => {
    fetchUser()
  }, [fetchUser])

  return {
    ...state,
    login,
    signup,
    logout,
    refresh,
    updateUser
  }
}