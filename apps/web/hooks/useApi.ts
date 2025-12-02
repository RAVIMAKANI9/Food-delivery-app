'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'

interface ApiOptions {
  url?: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  body?: any
  headers?: Record<string, string>
  retries?: number
  retryDelay?: number
}

interface ApiState<T> {
  data: T | null
  loading: boolean
  error: string | null
  lastFetched: Date | null
}

interface UseApiReturn<T> {
  data: T | null
  loading: boolean
  error: string | null
  execute: (options?: ApiOptions) => Promise<T | null>
  refetch: () => Promise<T | null>
  reset: () => void
}

export function useApi<T = any>(
  url: string | null,
  options: ApiOptions = {}
): UseApiReturn<T> {
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: false,
    error: null,
    lastFetched: null
  })

  const router = useRouter()
  const {
    method = 'GET',
    body,
    headers = {},
    retries = 3,
    retryDelay = 1000
  } = options

  const execute = useCallback(async (overrideOptions?: ApiOptions): Promise<T | null> => {
    const finalOptions = { ...options, ...overrideOptions }
    const targetUrl = url || finalOptions.url

    if (!targetUrl) {
      setState(prev => ({ ...prev, error: 'No URL provided' }))
      return null
    }

    setState(prev => ({ ...prev, loading: true, error: null }))

    let lastError: string | null = null

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const response = await fetch(targetUrl, {
          method: finalOptions.method || method,
          headers: {
            'Content-Type': 'application/json',
            ...headers,
            ...finalOptions.headers
          },
          body: finalOptions.body || body ? JSON.stringify(finalOptions.body || body) : undefined,
          credentials: 'include'
        })

        if (response.status === 401) {
          router.push('/login')
          return null
        }

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        }

        const data = await response.json()
        
        setState({
          data,
          loading: false,
          error: null,
          lastFetched: new Date()
        })

        return data
      } catch (error) {
        lastError = error instanceof Error ? error.message : 'Unknown error occurred'
        
        if (attempt < retries) {
          await new Promise(resolve => setTimeout(resolve, retryDelay * Math.pow(2, attempt)))
        }
      }
    }

    setState(prev => ({
      ...prev,
      loading: false,
      error: lastError
    }))

    return null
  }, [url, method, body, headers, retries, retryDelay, router])

  const refetch = useCallback(() => execute(), [execute])

  const reset = useCallback(() => {
    setState({
      data: null,
      loading: false,
      error: null,
      lastFetched: null
    })
  }, [])

  useEffect(() => {
    if (url && method === 'GET') {
      execute()
    }
  }, [url, method, execute])

  return {
    ...state,
    execute,
    refetch,
    reset
  }
}

// For mutations (POST, PUT, DELETE)
export function useMutation<T = any>(
  url: string,
  options: ApiOptions = {}
) {
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: false,
    error: null,
    lastFetched: null
  })

  const router = useRouter()

  const mutate = useCallback(async (data?: any, overrideOptions?: ApiOptions): Promise<T | null> => {
    setState(prev => ({ ...prev, loading: true, error: null }))

    try {
      const response = await fetch(url, {
        method: options.method || 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
          ...overrideOptions?.headers
        },
        body: data ? JSON.stringify(data) : undefined,
        credentials: 'include'
      })

      if (response.status === 401) {
        router.push('/login')
        return null
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const result = await response.json()
      
      setState({
        data: result,
        loading: false,
        error: null,
        lastFetched: new Date()
      })

      return result
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }))
      return null
    }
  }, [url, options, router])

  const reset = useCallback(() => {
    setState({
      data: null,
      loading: false,
      error: null,
      lastFetched: null
    })
  }, [])

  return {
    ...state,
    mutate,
    reset
  }
}