import { useApi, useMutation } from '@/hooks/useApi'

// Base API configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

// API client class for centralized configuration
class ApiClient {
  private baseURL: string

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL
  }

  private getURL(endpoint: string): string {
    return `${this.baseURL}${endpoint}`
  }

  // Auth endpoints
  async login(email: string, password: string) {
    const response = await fetch(this.getURL('/auth/login'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password }),
      credentials: 'include'
    })
    
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Login failed')
    }
    
    return response.json()
  }

  async signup(name: string, email: string, password: string) {
    const response = await fetch(this.getURL('/auth/signup'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name, email, password }),
      credentials: 'include'
    })
    
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Signup failed')
    }
    
    return response.json()
  }

  async logout() {
    const response = await fetch(this.getURL('/auth/logout'), {
      method: 'POST',
      credentials: 'include'
    })
    
    if (!response.ok) {
      throw new Error('Logout failed')
    }
    
    return response.json()
  }

  async getCurrentUser() {
    const response = await fetch(this.getURL('/auth/me'), {
      credentials: 'include'
    })
    
    if (!response.ok) {
      if (response.status === 401) {
        return null
      }
      throw new Error('Failed to fetch user')
    }
    
    return response.json()
  }

  async updateProfile(updates: any) {
    const response = await fetch(this.getURL('/auth/profile'), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updates),
      credentials: 'include'
    })
    
    if (!response.ok) {
      throw new Error('Failed to update profile')
    }
    
    return response.json()
  }

  // Briefs endpoints
  async getBriefs(params?: { page?: number; limit?: number; search?: string }) {
    const queryParams = new URLSearchParams()
    if (params?.page) queryParams.append('page', params.page.toString())
    if (params?.limit) queryParams.append('limit', params.limit.toString())
    if (params?.search) queryParams.append('search', params.search)
    
    const response = await fetch(this.getURL(`/briefs?${queryParams}`), {
      credentials: 'include'
    })
    
    if (!response.ok) {
      throw new Error('Failed to fetch briefs')
    }
    
    return response.json()
  }

  async getBrief(id: string) {
    const response = await fetch(this.getURL(`/briefs/${id}`), {
      credentials: 'include'
    })
    
    if (!response.ok) {
      throw new Error('Failed to fetch brief')
    }
    
    return response.json()
  }

  async createBrief(brief: any) {
    const response = await fetch(this.getURL('/briefs'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(brief),
      credentials: 'include'
    })
    
    if (!response.ok) {
      throw new Error('Failed to create brief')
    }
    
    return response.json()
  }

  async updateBrief(id: string, updates: any) {
    const response = await fetch(this.getURL(`/briefs/${id}`), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updates),
      credentials: 'include'
    })
    
    if (!response.ok) {
      throw new Error('Failed to update brief')
    }
    
    return response.json()
  }

  async deleteBrief(id: string) {
    const response = await fetch(this.getURL(`/briefs/${id}`), {
      method: 'DELETE',
      credentials: 'include'
    })
    
    if (!response.ok) {
      throw new Error('Failed to delete brief')
    }
    
    return response.json()
  }

  // AI generation endpoints
  async generateBriefContent(sectionId: string, context: any) {
    const response = await fetch(this.getURL('/ai/generate'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ sectionId, context }),
      credentials: 'include'
    })
    
    if (!response.ok) {
      throw new Error('Failed to generate content')
    }
    
    return response.json()
  }

  // Streaming endpoint for real-time AI generation
  createStreamingGeneration(sectionId: string, context: any): EventSource {
    const queryParams = new URLSearchParams({
      sectionId,
      context: JSON.stringify(context)
    })
    
    return new EventSource(this.getURL(`/ai/generate/stream?${queryParams}`))
  }

  // Analytics endpoints
  async getAnalytics(timeframe: string = '7d') {
    const response = await fetch(this.getURL(`/analytics?timeframe=${timeframe}`), {
      credentials: 'include'
    })
    
    if (!response.ok) {
      throw new Error('Failed to fetch analytics')
    }
    
    return response.json()
  }

  // Export endpoints
  async exportBrief(id: string, format: 'markdown' | 'json' | 'pdf' | 'docx') {
    const response = await fetch(this.getURL(`/briefs/${id}/export?format=${format}`), {
      credentials: 'include'
    })
    
    if (!response.ok) {
      throw new Error('Failed to export brief')
    }
    
    if (format === 'pdf' || format === 'docx') {
      // Handle file download
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `brief.${format}`
      a.click()
      window.URL.revokeObjectURL(url)
      return null
    }
    
    return response.json()
  }
}

// Create singleton instance
export const apiClient = new ApiClient()

// Hook-based API functions
export function useBriefs(params?: { page?: number; limit?: number; search?: string }) {
  const queryParams = new URLSearchParams()
  if (params?.page) queryParams.append('page', params.page.toString())
  if (params?.limit) queryParams.append('limit', params.limit.toString())
  if (params?.search) queryParams.append('search', params.search)
  
  return useApi(`/briefs?${queryParams}`)
}

export function useBrief(id: string) {
  return useApi(id ? `/briefs/${id}` : null)
}

export function useCreateBrief() {
  return useMutation('/briefs', { method: 'POST' })
}

export function useUpdateBrief(id: string) {
  return useMutation(`/briefs/${id}`, { method: 'PUT' })
}

export function useDeleteBrief(id: string) {
  return useMutation(`/briefs/${id}`, { method: 'DELETE' })
}

export function useAnalytics(timeframe: string = '7d') {
  return useApi(`/analytics?timeframe=${timeframe}`)
}

export default apiClient