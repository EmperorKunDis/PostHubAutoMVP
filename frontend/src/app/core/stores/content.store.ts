import { computed, inject } from '@angular/core';
import {
  signalStore,
  withState,
  withComputed,
  withMethods,
  patchState,
} from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';
import {
  ContentService,
  CreateTopicData,
  UpdateTopicData,
  CreateBlogPostData,
  UpdateBlogPostData,
  CreateSocialPostData,
  UpdateSocialPostData,
  ContentStats,
  PendingApprovalsCount,
} from '../../data/services/content.service';
import {
  Topic,
  BlogPost,
  SocialPost,
  CalendarEvent,
  ContentFilters,
} from '../models';

interface ContentState {
  topics: Topic[];
  blogPosts: BlogPost[];
  socialPosts: SocialPost[];
  calendarEvents: CalendarEvent[];
  stats: ContentStats | null;
  pendingCounts: PendingApprovalsCount | null;
  currentMonth: string;
  currentCompanyId: string | null;
  filters: ContentFilters;
  loading: boolean;
  error: string | null;
}

const initialState: ContentState = {
  topics: [],
  blogPosts: [],
  socialPosts: [],
  calendarEvents: [],
  stats: null,
  pendingCounts: null,
  currentMonth: new Date().toISOString().slice(0, 7),
  currentCompanyId: null,
  filters: {},
  loading: false,
  error: null,
};

export const ContentStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed((state) => ({
    pendingTopics: computed(() =>
      state.topics().filter((t) => t.status === 'pending_approval')
    ),
    approvedTopics: computed(() =>
      state.topics().filter((t) => t.status === 'approved')
    ),
    draftTopics: computed(() =>
      state.topics().filter((t) => t.status === 'draft')
    ),
    pendingBlogPosts: computed(() =>
      state.blogPosts().filter((b) => b.status === 'pending_approval')
    ),
    approvedBlogPosts: computed(() =>
      state.blogPosts().filter((b) => b.status === 'approved')
    ),
    publishedBlogPosts: computed(() =>
      state.blogPosts().filter((b) => b.status === 'published')
    ),
    pendingSocialPosts: computed(() =>
      state.socialPosts().filter((s) => s.status === 'pending_approval')
    ),
    approvedSocialPosts: computed(() =>
      state.socialPosts().filter((s) => s.status === 'approved')
    ),
    publishedSocialPosts: computed(() =>
      state.socialPosts().filter((s) => s.status === 'published')
    ),
    scheduledSocialPosts: computed(() =>
      state.socialPosts().filter((s) => s.scheduledAt && s.status === 'approved')
    ),
    totalPendingApprovals: computed(() => {
      const counts = state.pendingCounts();
      if (counts) {
        return counts.topics + counts.blogPosts + counts.socialPosts;
      }
      return (
        state.topics().filter((t) => t.status === 'pending_approval').length +
        state.blogPosts().filter((b) => b.status === 'pending_approval').length +
        state.socialPosts().filter((s) => s.status === 'pending_approval').length
      );
    }),
    filteredTopics: computed(() => {
      let result = state.topics();
      const filters = state.filters();
      if (filters.status) {
        result = result.filter((t) => t.status === filters.status);
      }
      if (filters.personaId) {
        result = result.filter((t) => t.personaId === filters.personaId);
      }
      if (filters.month) {
        result = result.filter((t) => t.month === filters.month);
      }
      return result;
    }),
    filteredBlogPosts: computed(() => {
      let result = state.blogPosts();
      const filters = state.filters();
      if (filters.status) {
        result = result.filter((b) => b.status === filters.status);
      }
      if (filters.personaId) {
        result = result.filter((b) => b.personaId === filters.personaId);
      }
      return result;
    }),
    filteredSocialPosts: computed(() => {
      let result = state.socialPosts();
      const filters = state.filters();
      if (filters.status) {
        result = result.filter((s) => s.status === filters.status);
      }
      if (filters.platform) {
        result = result.filter((s) => s.platform === filters.platform);
      }
      return result;
    }),
  })),
  withMethods((store, contentService = inject(ContentService)) => ({
    // =========================================================================
    // INITIALIZATION
    // =========================================================================

    setCompanyId(companyId: string) {
      patchState(store, { currentCompanyId: companyId });
    },

    // =========================================================================
    // TOPICS - LOAD
    // =========================================================================

    async loadTopics(companyId: string) {
      patchState(store, { loading: true, error: null, currentCompanyId: companyId });
      try {
        const topics = await contentService.getTopics(companyId, store.filters());
        patchState(store, { topics, loading: false });
      } catch {
        patchState(store, {
          loading: false,
          error: 'Failed to load topics',
        });
      }
    },

    // =========================================================================
    // TOPICS - CRUD
    // =========================================================================

    async createTopic(companyId: string, data: CreateTopicData): Promise<Topic> {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(contentService.createTopic(companyId, data));
        if (response.status === 'success') {
          const topics = [...store.topics(), response.data];
          patchState(store, { topics, loading: false });
          return response.data;
        }
        throw new Error('Create failed');
      } catch (e) {
        patchState(store, { loading: false, error: 'Failed to create topic' });
        throw e;
      }
    },

    async updateTopic(companyId: string, id: string, data: UpdateTopicData): Promise<Topic> {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(contentService.updateTopic(companyId, id, data));
        if (response.status === 'success') {
          const topics = store.topics().map((t) => (t.id === id ? response.data : t));
          patchState(store, { topics, loading: false });
          return response.data;
        }
        throw new Error('Update failed');
      } catch (e) {
        patchState(store, { loading: false, error: 'Failed to update topic' });
        throw e;
      }
    },

    async deleteTopic(companyId: string, id: string): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        await firstValueFrom(contentService.deleteTopic(companyId, id));
        const topics = store.topics().filter((t) => t.id !== id);
        patchState(store, { topics, loading: false });
      } catch (e) {
        patchState(store, { loading: false, error: 'Failed to delete topic' });
        throw e;
      }
    },

    // =========================================================================
    // TOPICS - APPROVAL
    // =========================================================================

    async approveTopic(companyId: string, topicId: string): Promise<Topic> {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(contentService.approveTopic(companyId, topicId));
        if (response.status === 'success') {
          const topics = store.topics().map((t) => (t.id === topicId ? response.data : t));
          patchState(store, { topics, loading: false });
          return response.data;
        }
        throw new Error('Approval failed');
      } catch {
        patchState(store, { loading: false, error: 'Failed to approve topic' });
        throw new Error('Approval failed');
      }
    },

    async rejectTopic(companyId: string, topicId: string, reason?: string): Promise<Topic> {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(contentService.rejectTopic(companyId, topicId, reason));
        if (response.status === 'success') {
          const topics = store.topics().map((t) => (t.id === topicId ? response.data : t));
          patchState(store, { topics, loading: false });
          return response.data;
        }
        throw new Error('Rejection failed');
      } catch {
        patchState(store, { loading: false, error: 'Failed to reject topic' });
        throw new Error('Rejection failed');
      }
    },

    async submitTopicForApproval(companyId: string, topicId: string): Promise<Topic> {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(contentService.submitTopicForApproval(companyId, topicId));
        if (response.status === 'success') {
          const topics = store.topics().map((t) => (t.id === topicId ? response.data : t));
          patchState(store, { topics, loading: false });
          return response.data;
        }
        throw new Error('Submit failed');
      } catch {
        patchState(store, { loading: false, error: 'Failed to submit topic for approval' });
        throw new Error('Submit failed');
      }
    },

    // =========================================================================
    // BLOG POSTS - LOAD
    // =========================================================================

    async loadBlogPosts(companyId: string) {
      patchState(store, { loading: true, error: null, currentCompanyId: companyId });
      try {
        const blogPosts = await contentService.getBlogPosts(companyId, store.filters());
        patchState(store, { blogPosts, loading: false });
      } catch {
        patchState(store, {
          loading: false,
          error: 'Failed to load blog posts',
        });
      }
    },

    // =========================================================================
    // BLOG POSTS - CRUD
    // =========================================================================

    async createBlogPost(companyId: string, data: CreateBlogPostData): Promise<BlogPost> {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(contentService.createBlogPost(companyId, data));
        if (response.status === 'success') {
          const blogPosts = [...store.blogPosts(), response.data];
          patchState(store, { blogPosts, loading: false });
          return response.data;
        }
        throw new Error('Create failed');
      } catch (e) {
        patchState(store, { loading: false, error: 'Failed to create blog post' });
        throw e;
      }
    },

    async updateBlogPost(companyId: string, id: string, data: UpdateBlogPostData): Promise<BlogPost> {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(contentService.updateBlogPost(companyId, id, data));
        if (response.status === 'success') {
          const blogPosts = store.blogPosts().map((b) => (b.id === id ? response.data : b));
          patchState(store, { blogPosts, loading: false });
          return response.data;
        }
        throw new Error('Update failed');
      } catch (e) {
        patchState(store, { loading: false, error: 'Failed to update blog post' });
        throw e;
      }
    },

    async deleteBlogPost(companyId: string, id: string): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        await firstValueFrom(contentService.deleteBlogPost(companyId, id));
        const blogPosts = store.blogPosts().filter((b) => b.id !== id);
        patchState(store, { blogPosts, loading: false });
      } catch (e) {
        patchState(store, { loading: false, error: 'Failed to delete blog post' });
        throw e;
      }
    },

    // =========================================================================
    // BLOG POSTS - APPROVAL & PUBLISH
    // =========================================================================

    async approveBlogPost(companyId: string, postId: string): Promise<BlogPost> {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(contentService.approveBlogPost(companyId, postId));
        if (response.status === 'success') {
          const blogPosts = store.blogPosts().map((b) => (b.id === postId ? response.data : b));
          patchState(store, { blogPosts, loading: false });
          return response.data;
        }
        throw new Error('Approval failed');
      } catch {
        patchState(store, { loading: false, error: 'Failed to approve blog post' });
        throw new Error('Approval failed');
      }
    },

    async rejectBlogPost(companyId: string, postId: string, reason?: string): Promise<BlogPost> {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(contentService.rejectBlogPost(companyId, postId, reason));
        if (response.status === 'success') {
          const blogPosts = store.blogPosts().map((b) => (b.id === postId ? response.data : b));
          patchState(store, { blogPosts, loading: false });
          return response.data;
        }
        throw new Error('Rejection failed');
      } catch {
        patchState(store, { loading: false, error: 'Failed to reject blog post' });
        throw new Error('Rejection failed');
      }
    },

    async submitBlogPostForApproval(companyId: string, postId: string): Promise<BlogPost> {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(contentService.submitBlogPostForApproval(companyId, postId));
        if (response.status === 'success') {
          const blogPosts = store.blogPosts().map((b) => (b.id === postId ? response.data : b));
          patchState(store, { blogPosts, loading: false });
          return response.data;
        }
        throw new Error('Submit failed');
      } catch {
        patchState(store, { loading: false, error: 'Failed to submit blog post for approval' });
        throw new Error('Submit failed');
      }
    },

    async publishBlogPost(companyId: string, postId: string, publishedUrl?: string): Promise<BlogPost> {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(contentService.publishBlogPost(companyId, postId, publishedUrl));
        if (response.status === 'success') {
          const blogPosts = store.blogPosts().map((b) => (b.id === postId ? response.data : b));
          patchState(store, { blogPosts, loading: false });
          return response.data;
        }
        throw new Error('Publish failed');
      } catch {
        patchState(store, { loading: false, error: 'Failed to publish blog post' });
        throw new Error('Publish failed');
      }
    },

    // =========================================================================
    // SOCIAL POSTS - LOAD
    // =========================================================================

    async loadSocialPosts(companyId: string) {
      patchState(store, { loading: true, error: null, currentCompanyId: companyId });
      try {
        const socialPosts = await contentService.getSocialPosts(companyId, store.filters());
        patchState(store, { socialPosts, loading: false });
      } catch {
        patchState(store, {
          loading: false,
          error: 'Failed to load social posts',
        });
      }
    },

    // =========================================================================
    // SOCIAL POSTS - CRUD
    // =========================================================================

    async createSocialPost(companyId: string, data: CreateSocialPostData): Promise<SocialPost> {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(contentService.createSocialPost(companyId, data));
        if (response.status === 'success') {
          const socialPosts = [...store.socialPosts(), response.data];
          patchState(store, { socialPosts, loading: false });
          return response.data;
        }
        throw new Error('Create failed');
      } catch (e) {
        patchState(store, { loading: false, error: 'Failed to create social post' });
        throw e;
      }
    },

    async updateSocialPost(companyId: string, id: string, data: UpdateSocialPostData): Promise<SocialPost> {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(contentService.updateSocialPost(companyId, id, data));
        if (response.status === 'success') {
          const socialPosts = store.socialPosts().map((s) => (s.id === id ? response.data : s));
          patchState(store, { socialPosts, loading: false });
          return response.data;
        }
        throw new Error('Update failed');
      } catch (e) {
        patchState(store, { loading: false, error: 'Failed to update social post' });
        throw e;
      }
    },

    async deleteSocialPost(companyId: string, id: string): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        await firstValueFrom(contentService.deleteSocialPost(companyId, id));
        const socialPosts = store.socialPosts().filter((s) => s.id !== id);
        patchState(store, { socialPosts, loading: false });
      } catch (e) {
        patchState(store, { loading: false, error: 'Failed to delete social post' });
        throw e;
      }
    },

    // =========================================================================
    // SOCIAL POSTS - APPROVAL & PUBLISH
    // =========================================================================

    async approveSocialPost(companyId: string, postId: string): Promise<SocialPost> {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(contentService.approveSocialPost(companyId, postId));
        if (response.status === 'success') {
          const socialPosts = store.socialPosts().map((s) => (s.id === postId ? response.data : s));
          patchState(store, { socialPosts, loading: false });
          return response.data;
        }
        throw new Error('Approval failed');
      } catch {
        patchState(store, { loading: false, error: 'Failed to approve social post' });
        throw new Error('Approval failed');
      }
    },

    async rejectSocialPost(companyId: string, postId: string, reason?: string): Promise<SocialPost> {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(contentService.rejectSocialPost(companyId, postId, reason));
        if (response.status === 'success') {
          const socialPosts = store.socialPosts().map((s) => (s.id === postId ? response.data : s));
          patchState(store, { socialPosts, loading: false });
          return response.data;
        }
        throw new Error('Rejection failed');
      } catch {
        patchState(store, { loading: false, error: 'Failed to reject social post' });
        throw new Error('Rejection failed');
      }
    },

    async submitSocialPostForApproval(companyId: string, postId: string): Promise<SocialPost> {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(contentService.submitSocialPostForApproval(companyId, postId));
        if (response.status === 'success') {
          const socialPosts = store.socialPosts().map((s) => (s.id === postId ? response.data : s));
          patchState(store, { socialPosts, loading: false });
          return response.data;
        }
        throw new Error('Submit failed');
      } catch {
        patchState(store, { loading: false, error: 'Failed to submit social post for approval' });
        throw new Error('Submit failed');
      }
    },

    async publishSocialPost(companyId: string, postId: string, publishedUrl?: string, externalPostId?: string): Promise<SocialPost> {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(contentService.publishSocialPost(companyId, postId, publishedUrl, externalPostId));
        if (response.status === 'success') {
          const socialPosts = store.socialPosts().map((s) => (s.id === postId ? response.data : s));
          patchState(store, { socialPosts, loading: false });
          return response.data;
        }
        throw new Error('Publish failed');
      } catch {
        patchState(store, { loading: false, error: 'Failed to publish social post' });
        throw new Error('Publish failed');
      }
    },

    // =========================================================================
    // CALENDAR
    // =========================================================================

    async loadCalendar(companyId: string, month?: string) {
      const targetMonth = month || store.currentMonth();
      patchState(store, { loading: true, error: null, currentMonth: targetMonth, currentCompanyId: companyId });
      try {
        const response = await firstValueFrom(contentService.getCalendarEvents(companyId, targetMonth));
        if (response.status === 'success') {
          patchState(store, { calendarEvents: response.data, loading: false });
        }
      } catch {
        patchState(store, {
          loading: false,
          error: 'Failed to load calendar',
        });
      }
    },

    // =========================================================================
    // STATS
    // =========================================================================

    async loadStats(companyId: string) {
      patchState(store, { error: null });
      try {
        const response = await firstValueFrom(contentService.getContentStats(companyId));
        if (response.status === 'success') {
          patchState(store, { stats: response.data });
        }
      } catch {
        patchState(store, { error: 'Failed to load stats' });
      }
    },

    async loadPendingCounts(companyId: string) {
      patchState(store, { error: null });
      try {
        const response = await firstValueFrom(contentService.getPendingApprovals(companyId));
        if (response.status === 'success') {
          patchState(store, { pendingCounts: response.data });
        }
      } catch {
        patchState(store, { error: 'Failed to load pending counts' });
      }
    },

    // =========================================================================
    // UTILITIES
    // =========================================================================

    setFilters(filters: ContentFilters) {
      patchState(store, { filters });
    },

    setCurrentMonth(month: string) {
      patchState(store, { currentMonth: month });
    },

    clearError() {
      patchState(store, { error: null });
    },

    reset() {
      patchState(store, initialState);
    },
  }))
);
