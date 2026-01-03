export interface ApiResponse<T> {
  status: 'success' | 'error';
  data: T;
  meta?: ApiMeta;
}

export interface ApiErrorResponse {
  status: 'error';
  code: ApiErrorCode;
  message: string;
  errors?: Record<string, string[]>;
}

export interface ApiMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PaginatedRequest {
  page?: number;
  pageSize?: number;
  search?: string;
  ordering?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: ApiMeta;
}

export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'AUTHENTICATION_ERROR'
  | 'PERMISSION_DENIED'
  | 'NOT_FOUND'
  | 'RATE_LIMITED'
  | 'AI_SERVICE_ERROR'
  | 'PAYMENT_REQUIRED'
  | 'INTERNAL_ERROR';

export interface JobStatus {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  result?: unknown;
  error?: string;
  createdAt: string;
  updatedAt: string;
}

export type AIJobType =
  | 'scrape_dna'
  | 'generate_personas'
  | 'generate_topics'
  | 'generate_blogpost'
  | 'generate_social'
  | 'generate_image'
  | 'generate_video';

export type AIJobStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';

export interface AIJob {
  id: string;
  companyId: string;
  companyName: string;
  createdById?: string;
  jobType: AIJobType;
  jobTypeDisplay: string;
  status: AIJobStatus;
  statusDisplay: string;
  inputData: Record<string, unknown>;
  outputData: Record<string, unknown>;
  errorMessage: string;
  errorDetails: Record<string, unknown>;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  retryCount: number;
  maxRetries: number;
  celeryTaskId: string;
  priority: number;
  progress: number;
  progressMessage: string;
  tokensUsed: number;
  generationTimeSeconds?: number;
  canRetry: boolean;
  isFinished: boolean;
  durationSeconds?: number;
}

export interface AIJobList {
  id: string;
  companyName: string;
  jobType: AIJobType;
  jobTypeDisplay: string;
  status: AIJobStatus;
  statusDisplay: string;
  progress: number;
  progressMessage: string;
  createdAt: string;
  completedAt?: string;
  isFinished: boolean;
}

export interface JobCreatedResponse {
  jobId: string;
  status: AIJobStatus;
  message: string;
}

// SSE Event Types
export interface SSEProgressEvent {
  jobId: string;
  status: AIJobStatus;
  progress: number;
  message: string;
}

export interface SSECompletedEvent {
  jobId: string;
  status: 'completed';
  progress: 100;
  message: string;
  outputData: Record<string, unknown>;
  tokensUsed: number;
  durationSeconds?: number;
}

export interface SSEFailedEvent {
  jobId: string;
  status: 'failed';
  errorMessage: string;
  errorDetails: Record<string, unknown>;
  retryCount: number;
  canRetry: boolean;
}

export interface SSECancelledEvent {
  jobId: string;
  status: 'cancelled';
  message: string;
}

export interface SSEHeartbeatEvent {
  timestamp: number;
  elapsed: number;
}

export interface SSEErrorEvent {
  code: string;
  message: string;
}

export interface SSETimeoutEvent {
  message: string;
}

export type SSEJobEvent =
  | { type: 'progress'; data: SSEProgressEvent }
  | { type: 'completed'; data: SSECompletedEvent }
  | { type: 'failed'; data: SSEFailedEvent }
  | { type: 'cancelled'; data: SSECancelledEvent }
  | { type: 'heartbeat'; data: SSEHeartbeatEvent }
  | { type: 'error'; data: SSEErrorEvent }
  | { type: 'timeout'; data: SSETimeoutEvent };
