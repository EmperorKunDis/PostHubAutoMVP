import { Injectable, inject, NgZone } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  ApiResponse,
  AIJob,
  AIJobList,
  JobCreatedResponse,
  SSEJobEvent,
  SSEProgressEvent,
  SSECompletedEvent,
  SSEFailedEvent,
  SSECancelledEvent,
  SSEHeartbeatEvent,
  SSEErrorEvent,
  SSETimeoutEvent,
} from '../../core/models';

export interface GeneratePersonasParams {
  count?: number;
}

export interface GenerateTopicsParams {
  personaId: string;
  month: string;
  count?: number;
}

export interface GenerateBlogPostParams {
  topicId: string;
}

export interface GenerateSocialPostsParams {
  blogPostId: string;
  platforms?: string[];
}

export interface ScrapeDNAParams {
  website?: string;
  name?: string;
}

@Injectable({ providedIn: 'root' })
export class GenerationService {
  private http = inject(HttpClient);
  private ngZone = inject(NgZone);
  private baseUrl = '/api/v1/ai';

  private activeConnections = new Map<string, EventSource>();

  /**
   * Get the authentication token for SSE connection.
   * Reads from localStorage where the auth interceptor stores it.
   */
  private getAuthToken(): string | null {
    return localStorage.getItem('access_token');
  }

  // ==========================================================================
  // GENERATION ENDPOINTS
  // ==========================================================================

  /**
   * Start DNA scraping job for a company.
   */
  async scrapeDNA(companyId: string, params: ScrapeDNAParams = {}): Promise<JobCreatedResponse> {
    return firstValueFrom(
      this.http
        .post<ApiResponse<JobCreatedResponse>>(
          `${this.baseUrl}/companies/${companyId}/scrape-dna/`,
          params,
          { withCredentials: true }
        )
        .pipe(map((response) => response.data))
    );
  }

  /**
   * Start persona generation job for a company.
   */
  async generatePersonas(
    companyId: string,
    params: GeneratePersonasParams = {}
  ): Promise<JobCreatedResponse> {
    return firstValueFrom(
      this.http
        .post<ApiResponse<JobCreatedResponse>>(
          `${this.baseUrl}/companies/${companyId}/generate-personas/`,
          params,
          { withCredentials: true }
        )
        .pipe(map((response) => response.data))
    );
  }

  /**
   * Start topic generation job for a persona.
   */
  async generateTopics(
    companyId: string,
    params: GenerateTopicsParams
  ): Promise<JobCreatedResponse> {
    return firstValueFrom(
      this.http
        .post<ApiResponse<JobCreatedResponse>>(
          `${this.baseUrl}/companies/${companyId}/generate-topics/`,
          params,
          { withCredentials: true }
        )
        .pipe(map((response) => response.data))
    );
  }

  /**
   * Start blog post generation job from a topic.
   */
  async generateBlogPost(
    companyId: string,
    params: GenerateBlogPostParams
  ): Promise<JobCreatedResponse> {
    return firstValueFrom(
      this.http
        .post<ApiResponse<JobCreatedResponse>>(
          `${this.baseUrl}/companies/${companyId}/generate-blogpost/`,
          params,
          { withCredentials: true }
        )
        .pipe(map((response) => response.data))
    );
  }

  /**
   * Start social posts generation job from a blog post.
   */
  async generateSocialPosts(
    companyId: string,
    params: GenerateSocialPostsParams
  ): Promise<JobCreatedResponse> {
    return firstValueFrom(
      this.http
        .post<ApiResponse<JobCreatedResponse>>(
          `${this.baseUrl}/companies/${companyId}/generate-social/`,
          params,
          { withCredentials: true }
        )
        .pipe(map((response) => response.data))
    );
  }

  // ==========================================================================
  // JOB STATUS ENDPOINTS
  // ==========================================================================

  /**
   * Get job status by ID.
   */
  getJob(jobId: string): Observable<AIJob> {
    return this.http
      .get<ApiResponse<AIJob>>(`${this.baseUrl}/jobs/${jobId}/`, {
        withCredentials: true,
      })
      .pipe(map((response) => response.data));
  }

  /**
   * Cancel a running job.
   */
  async cancelJob(jobId: string): Promise<void> {
    await firstValueFrom(
      this.http.post<ApiResponse<{ jobId: string }>>(
        `${this.baseUrl}/jobs/${jobId}/cancel/`,
        {},
        { withCredentials: true }
      )
    );
  }

  /**
   * List jobs for a company.
   */
  getCompanyJobs(
    companyId: string,
    options: { status?: string; jobType?: string; limit?: number } = {}
  ): Observable<AIJobList[]> {
    const params: Record<string, string> = {};
    if (options.status) params['status'] = options.status;
    if (options.jobType) params['jobType'] = options.jobType;
    if (options.limit) params['limit'] = options.limit.toString();

    return this.http
      .get<ApiResponse<AIJobList[]>>(`${this.baseUrl}/companies/${companyId}/jobs/`, {
        params,
        withCredentials: true,
      })
      .pipe(map((response) => response.data));
  }

  /**
   * Get job statistics for a company.
   */
  getCompanyJobStats(companyId: string): Observable<Record<string, number>> {
    return this.http
      .get<ApiResponse<Record<string, number>>>(
        `${this.baseUrl}/companies/${companyId}/jobs/stats/`,
        { withCredentials: true }
      )
      .pipe(map((response) => response.data));
  }

  // ==========================================================================
  // SSE STREAMING
  // ==========================================================================

  /**
   * Stream job progress via Server-Sent Events.
   *
   * Returns an Observable that emits SSE events:
   * - progress: Job progress updates
   * - completed: Job finished successfully
   * - failed: Job failed with error
   * - cancelled: Job was cancelled
   * - heartbeat: Keep-alive ping
   * - error: Connection error
   * - timeout: Connection timed out
   *
   * The stream automatically closes when the job completes, fails, or times out.
   * Call disconnect() to manually close the connection.
   */
  streamJobProgress(jobId: string): Observable<SSEJobEvent> {
    return new Observable<SSEJobEvent>((subscriber) => {
      const token = this.getAuthToken();
      if (!token) {
        subscriber.error(new Error('No authentication token available'));
        return;
      }

      // Build URL with auth token as query parameter since EventSource doesn't support headers
      const url = `${this.baseUrl}/jobs/${jobId}/stream/?token=${encodeURIComponent(token)}`;

      // Check if there's already an active connection
      if (this.activeConnections.has(jobId)) {
        this.activeConnections.get(jobId)?.close();
      }

      const eventSource = new EventSource(url);
      this.activeConnections.set(jobId, eventSource);

      // Helper to run callbacks in Angular zone
      const emitInZone = (event: SSEJobEvent) => {
        this.ngZone.run(() => subscriber.next(event));
      };

      // Progress event
      eventSource.addEventListener('progress', (event: MessageEvent) => {
        try {
          const data: SSEProgressEvent = JSON.parse(event.data);
          emitInZone({ type: 'progress', data });
        } catch (e) {
          console.error('Failed to parse progress event:', e);
        }
      });

      // Completed event
      eventSource.addEventListener('completed', (event: MessageEvent) => {
        try {
          const data: SSECompletedEvent = JSON.parse(event.data);
          emitInZone({ type: 'completed', data });
          this.closeConnection(jobId);
          this.ngZone.run(() => subscriber.complete());
        } catch (e) {
          console.error('Failed to parse completed event:', e);
        }
      });

      // Failed event
      eventSource.addEventListener('failed', (event: MessageEvent) => {
        try {
          const data: SSEFailedEvent = JSON.parse(event.data);
          emitInZone({ type: 'failed', data });
          this.closeConnection(jobId);
          this.ngZone.run(() => subscriber.complete());
        } catch (e) {
          console.error('Failed to parse failed event:', e);
        }
      });

      // Cancelled event
      eventSource.addEventListener('cancelled', (event: MessageEvent) => {
        try {
          const data: SSECancelledEvent = JSON.parse(event.data);
          emitInZone({ type: 'cancelled', data });
          this.closeConnection(jobId);
          this.ngZone.run(() => subscriber.complete());
        } catch (e) {
          console.error('Failed to parse cancelled event:', e);
        }
      });

      // Heartbeat event
      eventSource.addEventListener('heartbeat', (event: MessageEvent) => {
        try {
          const data: SSEHeartbeatEvent = JSON.parse(event.data);
          emitInZone({ type: 'heartbeat', data });
        } catch (e) {
          console.error('Failed to parse heartbeat event:', e);
        }
      });

      // Error event from SSE
      eventSource.addEventListener('error', (event: MessageEvent) => {
        try {
          const data: SSEErrorEvent = JSON.parse(event.data);
          emitInZone({ type: 'error', data });
          this.closeConnection(jobId);
          this.ngZone.run(() => subscriber.complete());
        } catch (e) {
          console.error('Failed to parse error event:', e);
        }
      });

      // Timeout event
      eventSource.addEventListener('timeout', (event: MessageEvent) => {
        try {
          const data: SSETimeoutEvent = JSON.parse(event.data);
          emitInZone({ type: 'timeout', data });
          this.closeConnection(jobId);
          this.ngZone.run(() => subscriber.complete());
        } catch (e) {
          console.error('Failed to parse timeout event:', e);
        }
      });

      // Connection error
      eventSource.onerror = () => {
        emitInZone({
          type: 'error',
          data: { code: 'CONNECTION_ERROR', message: 'SSE connection failed' },
        });
        this.closeConnection(jobId);
        this.ngZone.run(() => subscriber.complete());
      };

      // Cleanup on unsubscribe
      return () => {
        this.closeConnection(jobId);
      };
    });
  }

  /**
   * Close an active SSE connection.
   */
  closeConnection(jobId: string): void {
    const eventSource = this.activeConnections.get(jobId);
    if (eventSource) {
      eventSource.close();
      this.activeConnections.delete(jobId);
    }
  }

  /**
   * Close all active SSE connections.
   * Call this on application/component destroy.
   */
  closeAllConnections(): void {
    this.activeConnections.forEach((eventSource) => eventSource.close());
    this.activeConnections.clear();
  }

  /**
   * Start a generation job and stream its progress.
   *
   * Convenience method that combines job creation and SSE streaming.
   * Returns an Observable that emits all SSE events for the job.
   */
  startAndStreamJob(
    jobType: 'scrapeDNA' | 'generatePersonas' | 'generateTopics' | 'generateBlogPost' | 'generateSocialPosts',
    companyId: string,
    params: Record<string, unknown> = {}
  ): Observable<SSEJobEvent> {
    return new Observable<SSEJobEvent>((subscriber) => {
      let jobId: string | null = null;

      (async () => {
        try {
          let response: JobCreatedResponse;

          switch (jobType) {
            case 'scrapeDNA':
              response = await this.scrapeDNA(companyId, params as unknown as ScrapeDNAParams);
              break;
            case 'generatePersonas':
              response = await this.generatePersonas(companyId, params as unknown as GeneratePersonasParams);
              break;
            case 'generateTopics':
              response = await this.generateTopics(companyId, params as unknown as GenerateTopicsParams);
              break;
            case 'generateBlogPost':
              response = await this.generateBlogPost(companyId, params as unknown as GenerateBlogPostParams);
              break;
            case 'generateSocialPosts':
              response = await this.generateSocialPosts(companyId, params as unknown as GenerateSocialPostsParams);
              break;
            default:
              throw new Error(`Unknown job type: ${jobType}`);
          }

          jobId = response.jobId;

          // Emit initial progress event
          subscriber.next({
            type: 'progress',
            data: {
              jobId: response.jobId,
              status: response.status,
              progress: 0,
              message: 'Job started',
            },
          });

          // Start streaming
          this.streamJobProgress(response.jobId).subscribe({
            next: (event) => subscriber.next(event),
            error: (err) => subscriber.error(err),
            complete: () => subscriber.complete(),
          });
        } catch (error) {
          subscriber.error(error);
        }
      })();

      // Cleanup
      return () => {
        if (jobId) {
          this.closeConnection(jobId);
        }
      };
    });
  }
}
