'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

interface StreamingOptions {
  url: string
  method?: 'GET' | 'POST'
  body?: any
  headers?: Record<string, string>
  onChunk?: (chunk: string) => void
  onProgress?: (progress: number) => void
  onComplete?: (fullResponse: string) => void
  onError?: (error: Error) => void
}

interface StreamingState {
  isConnected: boolean
  isStreaming: boolean
  data: string
  error: Error | null
  progress: number
}

interface UseStreamingSourceReturn extends StreamingState {
  connect: (options: StreamingOptions) => void
  disconnect: () => void
  reset: () => void
}

export function useStreamingSource(): UseStreamingSourceReturn {
  const [state, setState] = useState<StreamingState>({
    isConnected: false,
    isStreaming: false,
    data: '',
    error: null,
    progress: 0
  })

  const eventSourceRef = useRef<EventSource | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const optionsRef = useRef<StreamingOptions | null>(null)

  const connect = useCallback((options: StreamingOptions) => {
    // Clean up existing connection
    disconnect()

    optionsRef.current = options
    const { url, method = 'GET', body, headers = {}, onChunk, onProgress, onComplete, onError } = options

    setState(prev => ({
      ...prev,
      isConnected: true,
      isStreaming: true,
      error: null,
      data: '',
      progress: 0
    }))

    // For POST requests with body, use fetch with streaming
    if (method === 'POST' && body) {
      abortControllerRef.current = new AbortController()

      fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
          ...headers
        },
        body: JSON.stringify(body),
        signal: abortControllerRef.current.signal,
        credentials: 'include'
      })
      .then(response => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        }

        const reader = response.body?.getReader()
        const decoder = new TextDecoder()
        let fullResponse = ''

        if (!reader) {
          throw new Error('Response body is not readable')
        }

        const pump = async () => {
          try {
            const { done, value } = await reader.read()
            
            if (done) {
              setState(prev => ({
                ...prev,
                isStreaming: false,
                progress: 100
              }))
              onComplete?.(fullResponse)
              return
            }

            const chunk = decoder.decode(value, { stream: true })
            const lines = chunk.split('\n')
            
            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const data = line.slice(6)
                if (data === '[DONE]') {
                  setState(prev => ({
                    ...prev,
                    isStreaming: false,
                    progress: 100
                  }))
                  onComplete?.(fullResponse)
                  return
                }
                
                try {
                  const parsed = JSON.parse(data)
                  const content = parsed.content || parsed.text || data
                  fullResponse += content
                  
                  setState(prev => ({
                    ...prev,
                    data: fullResponse,
                    progress: Math.min(prev.progress + 5, 95)
                  }))
                  
                  onChunk?.(content)
                  onProgress?.(Math.min(state.progress + 5, 95))
                } catch (e) {
                  // If not JSON, treat as plain text
                  fullResponse += data
                  setState(prev => ({
                    ...prev,
                    data: fullResponse,
                    progress: Math.min(prev.progress + 5, 95)
                  }))
                  onChunk?.(data)
                  onProgress?.(Math.min(state.progress + 5, 95))
                }
              }
            }

            // Continue reading
            pump()
          } catch (error) {
            const err = error instanceof Error ? error : new Error('Streaming error')
            setState(prev => ({
              ...prev,
              isStreaming: false,
              error: err
            }))
            onError?.(err)
          }
        }

        pump()
      })
      .catch(error => {
        const err = error instanceof Error ? error : new Error('Connection failed')
        setState(prev => ({
          ...prev,
          isConnected: false,
          isStreaming: false,
          error: err
        }))
        onError?.(err)
      })
    } else {
      // For GET requests, use EventSource
      eventSourceRef.current = new EventSource(url)

      eventSourceRef.current.onopen = () => {
        setState(prev => ({
          ...prev,
          isConnected: true,
          error: null
        }))
      }

      eventSourceRef.current.onmessage = (event) => {
        const data = event.data
        
        if (data === '[DONE]') {
          setState(prev => ({
            ...prev,
            isStreaming: false,
            progress: 100
          }))
          onComplete?.(state.data)
          return
        }

        try {
          const parsed = JSON.parse(data)
          const content = parsed.content || parsed.text || data
          
          setState(prev => ({
            ...prev,
            data: prev.data + content,
            progress: Math.min(prev.progress + 5, 95)
          }))
          
          onChunk?.(content)
          onProgress?.(Math.min(state.progress + 5, 95))
        } catch (e) {
          // If not JSON, treat as plain text
          setState(prev => ({
            ...prev,
            data: prev.data + data,
            progress: Math.min(prev.progress + 5, 95)
          }))
          onChunk?.(data)
          onProgress?.(Math.min(state.progress + 5, 95))
        }
      }

      eventSourceRef.current.onerror = (error) => {
        const err = new Error('EventSource connection failed')
        setState(prev => ({
          ...prev,
          isConnected: false,
          isStreaming: false,
          error: err
        }))
        onError?.(err)
      }

      eventSourceRef.current.addEventListener('close', () => {
        setState(prev => ({
          ...prev,
          isConnected: false,
          isStreaming: false,
          progress: 100
        }))
        onComplete?.(state.data)
      })
    }
  }, [state.data, state.progress])

  const disconnect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close()
      eventSourceRef.current = null
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }

    setState(prev => ({
      ...prev,
      isConnected: false,
      isStreaming: false
    }))
  }, [])

  const reset = useCallback(() => {
    disconnect()
    setState({
      isConnected: false,
      isStreaming: false,
      data: '',
      error: null,
      progress: 0
    })
  }, [disconnect])

  useEffect(() => {
    return () => {
      disconnect()
    }
  }, [disconnect])

  return {
    ...state,
    connect,
    disconnect,
    reset
  }
}