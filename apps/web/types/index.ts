// User types
export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  plan: 'free' | 'pro' | 'enterprise'
  createdAt: string
  updatedAt: string
}

// Brief types
export interface Brief {
  id: string
  title: string
  description: string
  status: 'draft' | 'review' | 'approved' | 'rejected'
  priority: 'low' | 'medium' | 'high'
  category: string
  author: string
  authorId: string
  createdAt: string
  updatedAt: string
  sections: BriefSection[]
  metadata?: BriefMetadata
}

export interface BriefSection {
  id: string
  title: string
  content: string
  isRequired: boolean
  order: number
  aiGenerated?: boolean
  generatedAt?: string
}

export interface BriefMetadata {
  tags: string[]
  estimatedDuration?: number
  budget?: number
  targetAudience?: string[]
  channels: string[]
  attachments: Attachment[]
}

export interface Attachment {
  id: string
  name: string
  type: string
  size: number
  url: string
  uploadedAt: string
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

// Analytics types
export interface Analytics {
  briefsCreated: number
  briefsCompleted: number
  averageCompletionTime: number
  topCategories: CategoryStats[]
  activityOverTime: ActivityPoint[]
  userStats: UserAnalytics
}

export interface CategoryStats {
  category: string
  count: number
  percentage: number
}

export interface ActivityPoint {
  date: string
  briefsCreated: number
  briefsCompleted: number
}

export interface UserAnalytics {
  totalBriefs: number
  completedBriefs: number
  averageTimeSpent: number
  favoriteCategories: string[]
}

// AI Generation types
export interface AIGenerationRequest {
  sectionId: string
  context: {
    briefTitle?: string
    briefDescription?: string
    targetAudience?: string
    previousSections?: Record<string, string>
    additionalContext?: string
  }
  options?: {
    tone?: 'professional' | 'casual' | 'creative' | 'formal'
    length?: 'short' | 'medium' | 'long'
    includeExamples?: boolean
  }
}

export interface AIGenerationResponse {
  content: string
  sectionId: string
  tokensUsed: number
  generationTime: number
  model: string
}

// Streaming types
export interface StreamingChunk {
  type: 'content' | 'metadata' | 'error' | 'complete'
  data: any
  timestamp: string
}

export interface StreamingState {
  isConnected: boolean
  isStreaming: boolean
  progress: number
  currentChunk?: StreamingChunk
  error?: string
}

// Export types
export type ExportFormat = 'markdown' | 'json' | 'pdf' | 'docx'

export interface ExportOptions {
  format: ExportFormat
  includeMetadata?: boolean
  includeTimestamps?: boolean
  template?: string
}

// Form types
export interface LoginFormData {
  email: string
  password: string
  rememberMe?: boolean
}

export interface SignupFormData {
  name: string
  email: string
  password: string
  confirmPassword: string
  acceptTerms: boolean
}

export interface BriefFormData {
  title: string
  description: string
  category: string
  priority: 'low' | 'medium' | 'high'
  targetAudience?: string
  budget?: number
  deadline?: string
  tags: string[]
}

// Component props types
export interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
}

export interface ConfirmationDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  variant?: 'danger' | 'warning' | 'info'
}

export interface TableColumn<T> {
  key: keyof T
  title: string
  sortable?: boolean
  render?: (value: any, item: T, index: number) => React.ReactNode
  width?: string
}

export interface TableProps<T> {
  data: T[]
  columns: TableColumn<T>[]
  loading?: boolean
  pagination?: {
    page: number
    limit: number
    total: number
    onPageChange: (page: number) => void
    onLimitChange: (limit: number) => void
  }
  selection?: {
    selectedItems: string[]
    onSelectionChange: (selectedItems: string[]) => void
  }
  actions?: (item: T) => React.ReactNode
}

// Utility types
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>
export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}

// Error types
export interface ApiError {
  message: string
  code?: string
  details?: any
  statusCode?: number
}

export interface ValidationError {
  field: string
  message: string
  code?: string
}

// Theme types
export type ThemeMode = 'light' | 'dark' | 'system'

export interface ThemeConfig {
  mode: ThemeMode
  primaryColor: string
  accentColor: string
  borderRadius: string
  fontSize: 'sm' | 'md' | 'lg'
}