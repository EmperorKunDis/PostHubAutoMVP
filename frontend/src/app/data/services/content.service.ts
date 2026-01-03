import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  Topic,
  BlogPost,
  SocialPost,
  CalendarEvent,
  ContentFilters,
  ApiResponse,
} from '../../core/models';

// =============================================================================
// CREATE/UPDATE DTOs
// =============================================================================

export interface CreateTopicData {
  personaId: string;
  title: string;
  description?: string;
  keywords?: string[];
  month: string;
  weekNumber?: number;
}

export interface UpdateTopicData {
  title?: string;
  description?: string;
  keywords?: string[];
  weekNumber?: number;
}

export interface CreateBlogPostData {
  topicId: string;
  personaId: string;
  title: string;
  content: string;
  excerpt?: string;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
}

export interface UpdateBlogPostData {
  title?: string;
  content?: string;
  excerpt?: string;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  editNotes?: string;
}

export interface CreateSocialPostData {
  blogPostId: string;
  platform: string;
  content: string;
  hashtags?: string[];
  callToAction?: string;
  scheduledAt?: string;
}

export interface UpdateSocialPostData {
  content?: string;
  hashtags?: string[];
  callToAction?: string;
  scheduledAt?: string;
  editNotes?: string;
}

export interface PublishData {
  publishedUrl?: string;
  externalPostId?: string;
}

export interface ContentStats {
  topics: {
    total: number;
    draft: number;
    pending: number;
    approved: number;
    rejected: number;
  };
  blogPosts: {
    total: number;
    draft: number;
    pending: number;
    approved: number;
    published: number;
  };
  socialPosts: {
    total: number;
    draft: number;
    pending: number;
    approved: number;
    published: number;
    byPlatform: Record<string, number>;
  };
}

export interface PendingApprovalsCount {
  topics: number;
  blogPosts: number;
  socialPosts: number;
}

// =============================================================================
// SERVICE
// =============================================================================

@Injectable({ providedIn: 'root' })
export class ContentService {
  private http = inject(HttpClient);
  private baseUrl = '/api/v1/content';

  // ===========================================================================
  // TOPICS
  // ===========================================================================

  getTopics(companyId: string, filters?: ContentFilters): Promise<Topic[]> {
    let params = new HttpParams().set('companyId', companyId);
    if (filters?.status) params = params.set('status', filters.status);
    if (filters?.personaId) params = params.set('personaId', filters.personaId);
    if (filters?.month) params = params.set('month', filters.month);

    return firstValueFrom(
      this.http
        .get<ApiResponse<Topic[]>>(`${this.baseUrl}/topics/`, {
          params,
          withCredentials: true,
        })
        .pipe(map((response) => response.data))
    );
  }

  getTopic(companyId: string, id: string): Observable<ApiResponse<Topic>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.get<ApiResponse<Topic>>(`${this.baseUrl}/topics/${id}/`, {
      params,
      withCredentials: true,
    });
  }

  createTopic(companyId: string, data: CreateTopicData): Observable<ApiResponse<Topic>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.post<ApiResponse<Topic>>(`${this.baseUrl}/topics/`, data, {
      params,
      withCredentials: true,
    });
  }

  updateTopic(companyId: string, id: string, data: UpdateTopicData): Observable<ApiResponse<Topic>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.patch<ApiResponse<Topic>>(`${this.baseUrl}/topics/${id}/`, data, {
      params,
      withCredentials: true,
    });
  }

  deleteTopic(companyId: string, id: string): Observable<void> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.delete<void>(`${this.baseUrl}/topics/${id}/`, {
      params,
      withCredentials: true,
    });
  }

  approveTopic(companyId: string, id: string): Observable<ApiResponse<Topic>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.post<ApiResponse<Topic>>(`${this.baseUrl}/topics/${id}/approve/`, {}, {
      params,
      withCredentials: true,
    });
  }

  rejectTopic(companyId: string, id: string, reason?: string): Observable<ApiResponse<Topic>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.post<ApiResponse<Topic>>(`${this.baseUrl}/topics/${id}/reject/`, { reason }, {
      params,
      withCredentials: true,
    });
  }

  submitTopicForApproval(companyId: string, id: string): Observable<ApiResponse<Topic>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.post<ApiResponse<Topic>>(`${this.baseUrl}/topics/${id}/submit-for-approval/`, {}, {
      params,
      withCredentials: true,
    });
  }

  getPendingTopics(companyId: string): Observable<ApiResponse<Topic[]>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.get<ApiResponse<Topic[]>>(`${this.baseUrl}/topics/pending/`, {
      params,
      withCredentials: true,
    });
  }

  // ===========================================================================
  // BLOG POSTS
  // ===========================================================================

  getBlogPosts(companyId: string, filters?: ContentFilters): Promise<BlogPost[]> {
    let params = new HttpParams().set('companyId', companyId);
    if (filters?.status) params = params.set('status', filters.status);
    if (filters?.personaId) params = params.set('personaId', filters.personaId);

    return firstValueFrom(
      this.http
        .get<ApiResponse<BlogPost[]>>(`${this.baseUrl}/blog-posts/`, {
          params,
          withCredentials: true,
        })
        .pipe(map((response) => response.data))
    );
  }

  getBlogPost(companyId: string, id: string): Observable<ApiResponse<BlogPost>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.get<ApiResponse<BlogPost>>(`${this.baseUrl}/blog-posts/${id}/`, {
      params,
      withCredentials: true,
    });
  }

  getBlogPostBySlug(companyId: string, slug: string): Observable<ApiResponse<BlogPost>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.get<ApiResponse<BlogPost>>(`${this.baseUrl}/blog-posts/by-slug/${slug}/`, {
      params,
      withCredentials: true,
    });
  }

  createBlogPost(companyId: string, data: CreateBlogPostData): Observable<ApiResponse<BlogPost>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.post<ApiResponse<BlogPost>>(`${this.baseUrl}/blog-posts/`, data, {
      params,
      withCredentials: true,
    });
  }

  updateBlogPost(companyId: string, id: string, data: UpdateBlogPostData): Observable<ApiResponse<BlogPost>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.patch<ApiResponse<BlogPost>>(`${this.baseUrl}/blog-posts/${id}/`, data, {
      params,
      withCredentials: true,
    });
  }

  deleteBlogPost(companyId: string, id: string): Observable<void> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.delete<void>(`${this.baseUrl}/blog-posts/${id}/`, {
      params,
      withCredentials: true,
    });
  }

  approveBlogPost(companyId: string, id: string): Observable<ApiResponse<BlogPost>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.post<ApiResponse<BlogPost>>(`${this.baseUrl}/blog-posts/${id}/approve/`, {}, {
      params,
      withCredentials: true,
    });
  }

  rejectBlogPost(companyId: string, id: string, reason?: string): Observable<ApiResponse<BlogPost>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.post<ApiResponse<BlogPost>>(`${this.baseUrl}/blog-posts/${id}/reject/`, { reason }, {
      params,
      withCredentials: true,
    });
  }

  submitBlogPostForApproval(companyId: string, id: string): Observable<ApiResponse<BlogPost>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.post<ApiResponse<BlogPost>>(`${this.baseUrl}/blog-posts/${id}/submit-for-approval/`, {}, {
      params,
      withCredentials: true,
    });
  }

  publishBlogPost(companyId: string, id: string, publishedUrl?: string): Observable<ApiResponse<BlogPost>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.post<ApiResponse<BlogPost>>(`${this.baseUrl}/blog-posts/${id}/publish/`, { publishedUrl }, {
      params,
      withCredentials: true,
    });
  }

  getPendingBlogPosts(companyId: string): Observable<ApiResponse<BlogPost[]>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.get<ApiResponse<BlogPost[]>>(`${this.baseUrl}/blog-posts/pending/`, {
      params,
      withCredentials: true,
    });
  }

  // ===========================================================================
  // SOCIAL POSTS
  // ===========================================================================

  getSocialPosts(companyId: string, filters?: ContentFilters): Promise<SocialPost[]> {
    let params = new HttpParams().set('companyId', companyId);
    if (filters?.status) params = params.set('status', filters.status);
    if (filters?.personaId) params = params.set('personaId', filters.personaId);
    if (filters?.platform) params = params.set('platform', filters.platform);

    return firstValueFrom(
      this.http
        .get<ApiResponse<SocialPost[]>>(`${this.baseUrl}/social-posts/`, {
          params,
          withCredentials: true,
        })
        .pipe(map((response) => response.data))
    );
  }

  getSocialPost(companyId: string, id: string): Observable<ApiResponse<SocialPost>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.get<ApiResponse<SocialPost>>(`${this.baseUrl}/social-posts/${id}/`, {
      params,
      withCredentials: true,
    });
  }

  getSocialPostsForBlogPost(companyId: string, blogPostId: string): Observable<ApiResponse<SocialPost[]>> {
    const params = new HttpParams()
      .set('companyId', companyId)
      .set('blogPostId', blogPostId);
    return this.http.get<ApiResponse<SocialPost[]>>(`${this.baseUrl}/social-posts/`, {
      params,
      withCredentials: true,
    });
  }

  createSocialPost(companyId: string, data: CreateSocialPostData): Observable<ApiResponse<SocialPost>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.post<ApiResponse<SocialPost>>(`${this.baseUrl}/social-posts/`, data, {
      params,
      withCredentials: true,
    });
  }

  updateSocialPost(companyId: string, id: string, data: UpdateSocialPostData): Observable<ApiResponse<SocialPost>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.patch<ApiResponse<SocialPost>>(`${this.baseUrl}/social-posts/${id}/`, data, {
      params,
      withCredentials: true,
    });
  }

  deleteSocialPost(companyId: string, id: string): Observable<void> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.delete<void>(`${this.baseUrl}/social-posts/${id}/`, {
      params,
      withCredentials: true,
    });
  }

  approveSocialPost(companyId: string, id: string): Observable<ApiResponse<SocialPost>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.post<ApiResponse<SocialPost>>(`${this.baseUrl}/social-posts/${id}/approve/`, {}, {
      params,
      withCredentials: true,
    });
  }

  rejectSocialPost(companyId: string, id: string, reason?: string): Observable<ApiResponse<SocialPost>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.post<ApiResponse<SocialPost>>(`${this.baseUrl}/social-posts/${id}/reject/`, { reason }, {
      params,
      withCredentials: true,
    });
  }

  submitSocialPostForApproval(companyId: string, id: string): Observable<ApiResponse<SocialPost>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.post<ApiResponse<SocialPost>>(`${this.baseUrl}/social-posts/${id}/submit-for-approval/`, {}, {
      params,
      withCredentials: true,
    });
  }

  publishSocialPost(companyId: string, id: string, publishedUrl?: string, externalPostId?: string): Observable<ApiResponse<SocialPost>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.post<ApiResponse<SocialPost>>(
      `${this.baseUrl}/social-posts/${id}/publish/`,
      { publishedUrl, externalPostId },
      { params, withCredentials: true }
    );
  }

  getPendingSocialPosts(companyId: string): Observable<ApiResponse<SocialPost[]>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.get<ApiResponse<SocialPost[]>>(`${this.baseUrl}/social-posts/pending/`, {
      params,
      withCredentials: true,
    });
  }

  getScheduledSocialPosts(companyId: string, platform?: string): Observable<ApiResponse<SocialPost[]>> {
    let params = new HttpParams().set('companyId', companyId);
    if (platform) params = params.set('platform', platform);
    return this.http.get<ApiResponse<SocialPost[]>>(`${this.baseUrl}/social-posts/scheduled/`, {
      params,
      withCredentials: true,
    });
  }

  // ===========================================================================
  // STATS & DASHBOARD
  // ===========================================================================

  getContentStats(companyId: string): Observable<ApiResponse<ContentStats>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.get<ApiResponse<ContentStats>>(`${this.baseUrl}/stats/`, {
      params,
      withCredentials: true,
    });
  }

  getPendingApprovals(companyId: string): Observable<ApiResponse<PendingApprovalsCount>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.get<ApiResponse<PendingApprovalsCount>>(`${this.baseUrl}/pending-approvals/`, {
      params,
      withCredentials: true,
    });
  }

  // ===========================================================================
  // CALENDAR
  // ===========================================================================

  getCalendarEvents(companyId: string, month: string): Observable<ApiResponse<CalendarEvent[]>> {
    const params = new HttpParams()
      .set('companyId', companyId)
      .set('month', month);
    return this.http.get<ApiResponse<CalendarEvent[]>>(`${this.baseUrl}/calendar/`, {
      params,
      withCredentials: true,
    });
  }

  // ===========================================================================
  // REGENERATION (AI)
  // ===========================================================================

  regenerateTopic(companyId: string, id: string, feedback?: string): Observable<ApiResponse<Topic>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.post<ApiResponse<Topic>>(`/api/v1/ai/topics/${id}/regenerate/`, { feedback }, {
      params,
      withCredentials: true,
    });
  }

  regenerateBlogPost(companyId: string, id: string, feedback?: string): Observable<ApiResponse<BlogPost>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.post<ApiResponse<BlogPost>>(`/api/v1/ai/blog-posts/${id}/regenerate/`, { feedback }, {
      params,
      withCredentials: true,
    });
  }

  regenerateSocialPost(companyId: string, id: string, feedback?: string): Observable<ApiResponse<SocialPost>> {
    const params = new HttpParams().set('companyId', companyId);
    return this.http.post<ApiResponse<SocialPost>>(`/api/v1/ai/social-posts/${id}/regenerate/`, { feedback }, {
      params,
      withCredentials: true,
    });
  }
}
