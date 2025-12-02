export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface HealthCheckResponse {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  uptime: number;
  services: {
    database: 'connected' | 'disconnected';
    redis: 'connected' | 'disconnected';
  };
}

export interface CreateBriefRequest {
  title: string;
  description?: string;
  prompt: string;
  metadata?: Record<string, unknown>;
}

export interface CreateBriefResponse {
  id: string;
  title: string;
  status: string;
  message: string;
  estimatedCompletionTime?: string;
}

export interface BriefResponse {
  id: string;
  userId: string;
  title: string;
  description?: string;
  status: string;
  prompt?: string;
  metadata?: Record<string, unknown>;
  sections?: Array<{
    id: string;
    sectionName: string;
    content: string;
    order: number;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRefinementRequest {
  projectBriefId: string;
  prompt: string;
  sectionName?: string;
}

export interface CreateRefinementResponse {
  id: string;
  projectBriefId: string;
  status: string;
  message: string;
}
