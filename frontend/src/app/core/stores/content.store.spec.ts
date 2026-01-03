import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';
import { ContentStore } from './content.store';
import { ContentService } from '../../data/services/content.service';
import { Topic, BlogPost, SocialPost, CalendarEvent } from '../models';

describe('ContentStore', () => {
  let store: InstanceType<typeof ContentStore>;
  let contentServiceSpy: jest.Mocked<ContentService>;

  const mockTopic: Topic = {
    id: 't1',
    companyId: 'c1',
    personaId: 'p1',
    title: 'Test Topic',
    description: 'Topic description',
    keywords: ['test', 'topic'],
    month: '2024-01',
    status: 'pending_approval' as const,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  };

  const mockApprovedTopic: Topic = {
    ...mockTopic,
    id: 't2',
    title: 'Approved Topic',
    status: 'approved' as const,
  };

  const mockBlogPost: BlogPost = {
    id: 'b1',
    companyId: 'c1',
    topicId: 't1',
    personaId: 'p1',
    title: 'Test Blog',
    content: '<p>Content</p>',
    excerpt: 'Excerpt',
    status: 'pending_approval' as const,
    editedByMarketer: false,
    wordCount: 100,
    readingTime: 1,
    socialPostsCount: 0,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  };

  const mockSocialPost: SocialPost = {
    id: 's1',
    companyId: 'c1',
    blogPostId: 'b1',
    personaId: 'p1',
    platform: 'facebook' as const,
    content: 'Social content',
    hashtags: ['#test'],
    status: 'pending_approval' as const,
    scheduledAt: '2024-01-15T10:00:00Z',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  };

  const mockCalendarEvent: CalendarEvent = {
    id: 'e1',
    date: '2024-01-15',
    type: 'social_post',
    title: 'Facebook Post',
    platform: 'facebook',
    status: 'scheduled',
  };

  beforeEach(() => {
    contentServiceSpy = {
      getTopics: jest.fn(),
      getTopic: jest.fn(),
      approveTopic: jest.fn(),
      rejectTopic: jest.fn(),
      regenerateTopic: jest.fn(),
      getBlogPosts: jest.fn(),
      getBlogPost: jest.fn(),
      approveBlogPost: jest.fn(),
      rejectBlogPost: jest.fn(),
      updateBlogPost: jest.fn(),
      regenerateBlogPost: jest.fn(),
      getSocialPosts: jest.fn(),
      getSocialPost: jest.fn(),
      approveSocialPost: jest.fn(),
      rejectSocialPost: jest.fn(),
      updateSocialPost: jest.fn(),
      regenerateSocialPost: jest.fn(),
      getCalendarEvents: jest.fn(),
    } as any;

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ContentStore,
        { provide: ContentService, useValue: contentServiceSpy },
      ],
    });

    store = TestBed.inject(ContentStore);
  });

  it('should be created', () => {
    expect(store).toBeTruthy();
  });

  describe('initial state', () => {
    it('should have empty topics', () => {
      expect(store.topics()).toEqual([]);
    });

    it('should have empty blogPosts', () => {
      expect(store.blogPosts()).toEqual([]);
    });

    it('should have empty socialPosts', () => {
      expect(store.socialPosts()).toEqual([]);
    });

    it('should have current month set', () => {
      const currentMonth = new Date().toISOString().slice(0, 7);
      expect(store.currentMonth()).toBe(currentMonth);
    });
  });

  describe('loadTopics', () => {
    it('should load topics for company', async () => {
      contentServiceSpy.getTopics.mockResolvedValue([mockTopic, mockApprovedTopic]);

      await store.loadTopics('c1');

      expect(store.topics()).toEqual([mockTopic, mockApprovedTopic]);
      expect(store.loading()).toBe(false);
    });

    it('should set error on failure', async () => {
      contentServiceSpy.getTopics.mockRejectedValue(new Error('Network error'));

      await store.loadTopics('c1');

      expect(store.error()).toBe('Failed to load topics');
    });
  });

  describe('loadBlogPosts', () => {
    it('should load blog posts for company', async () => {
      contentServiceSpy.getBlogPosts.mockResolvedValue([mockBlogPost]);

      await store.loadBlogPosts('c1');

      expect(store.blogPosts()).toEqual([mockBlogPost]);
    });

    it('should set error on failure', async () => {
      contentServiceSpy.getBlogPosts.mockRejectedValue(new Error('Error'));

      await store.loadBlogPosts('c1');

      expect(store.error()).toBe('Failed to load blog posts');
    });
  });

  describe('loadSocialPosts', () => {
    it('should load social posts for company', async () => {
      contentServiceSpy.getSocialPosts.mockResolvedValue([mockSocialPost]);

      await store.loadSocialPosts('c1');

      expect(store.socialPosts()).toEqual([mockSocialPost]);
    });

    it('should set error on failure', async () => {
      contentServiceSpy.getSocialPosts.mockRejectedValue(new Error('Error'));

      await store.loadSocialPosts('c1');

      expect(store.error()).toBe('Failed to load social posts');
    });
  });

  describe('loadCalendar', () => {
    it('should load calendar events', async () => {
      contentServiceSpy.getCalendarEvents.mockReturnValue(
        of({ status: 'success', data: [mockCalendarEvent] })
      );

      await store.loadCalendar('c1', '2024-01');

      expect(store.calendarEvents()).toEqual([mockCalendarEvent]);
      expect(store.currentMonth()).toBe('2024-01');
    });

    it('should use current month if not specified', async () => {
      const currentMonth = new Date().toISOString().slice(0, 7);
      contentServiceSpy.getCalendarEvents.mockReturnValue(
        of({ status: 'success', data: [] })
      );

      await store.loadCalendar('c1');

      expect(contentServiceSpy.getCalendarEvents).toHaveBeenCalledWith('c1', currentMonth);
    });
  });

  describe('approveTopic', () => {
    beforeEach(async () => {
      contentServiceSpy.getTopics.mockResolvedValue([mockTopic]);
      await store.loadTopics('c1');
    });

    it('should approve topic', async () => {
      const approvedTopic: Topic = { ...mockTopic, status: 'approved' as const };
      contentServiceSpy.approveTopic.mockReturnValue(
        of({ status: 'success' as const, data: approvedTopic })
      );

      await store.approveTopic('c1', 't1');

      const topic = store.topics().find((t) => t.id === 't1');
      expect(topic?.status).toBe('approved');
    });

    it('should set error on failure', async () => {
      contentServiceSpy.approveTopic.mockReturnValue(
        throwError(() => new Error('Approval failed'))
      );

      await expect(store.approveTopic('c1', 't1')).rejects.toThrow();

      expect(store.error()).toBe('Failed to approve topic');
    });
  });

  describe('rejectTopic', () => {
    beforeEach(async () => {
      contentServiceSpy.getTopics.mockResolvedValue([mockTopic]);
      await store.loadTopics('c1');
    });

    it('should reject topic with feedback', async () => {
      const rejectedTopic: Topic = { ...mockTopic, status: 'rejected' as const };
      contentServiceSpy.rejectTopic.mockReturnValue(
        of({ status: 'success' as const, data: rejectedTopic })
      );

      await store.rejectTopic('c1', 't1', 'Needs work');

      const topic = store.topics().find((t) => t.id === 't1');
      expect(topic?.status).toBe('rejected');
    });
  });

  describe('approveBlogPost', () => {
    beforeEach(async () => {
      contentServiceSpy.getBlogPosts.mockResolvedValue([mockBlogPost]);
      await store.loadBlogPosts('c1');
    });

    it('should approve blog post', async () => {
      const approvedPost: BlogPost = { ...mockBlogPost, status: 'approved' as const };
      contentServiceSpy.approveBlogPost.mockReturnValue(
        of({ status: 'success' as const, data: approvedPost })
      );

      await store.approveBlogPost('c1', 'b1');

      const post = store.blogPosts().find((b) => b.id === 'b1');
      expect(post?.status).toBe('approved');
    });
  });

  describe('approveSocialPost', () => {
    beforeEach(async () => {
      contentServiceSpy.getSocialPosts.mockResolvedValue([mockSocialPost]);
      await store.loadSocialPosts('c1');
    });

    it('should approve social post', async () => {
      const approvedPost: SocialPost = { ...mockSocialPost, status: 'scheduled' as const };
      contentServiceSpy.approveSocialPost.mockReturnValue(
        of({ status: 'success' as const, data: approvedPost })
      );

      await store.approveSocialPost('c1', 's1');

      const post = store.socialPosts().find((s) => s.id === 's1');
      expect(post?.status).toBe('scheduled');
    });
  });

  describe('setFilters', () => {
    it('should set filters', () => {
      store.setFilters({ status: 'pending_approval', personaId: 'p1' });

      expect(store.filters()).toEqual({ status: 'pending_approval', personaId: 'p1' });
    });
  });

  describe('setCurrentMonth', () => {
    it('should set current month', () => {
      store.setCurrentMonth('2024-02');

      expect(store.currentMonth()).toBe('2024-02');
    });
  });

  describe('computed properties', () => {
    beforeEach(async () => {
      contentServiceSpy.getTopics.mockResolvedValue([mockTopic, mockApprovedTopic]);
      contentServiceSpy.getBlogPosts.mockResolvedValue([mockBlogPost]);
      contentServiceSpy.getSocialPosts.mockResolvedValue([mockSocialPost]);
      await store.loadTopics('c1');
      await store.loadBlogPosts('c1');
      await store.loadSocialPosts('c1');
    });

    it('should compute pendingTopics', () => {
      expect(store.pendingTopics()).toHaveLength(1);
      expect(store.pendingTopics()[0].id).toBe('t1');
    });

    it('should compute approvedTopics', () => {
      expect(store.approvedTopics()).toHaveLength(1);
      expect(store.approvedTopics()[0].id).toBe('t2');
    });

    it('should compute pendingBlogPosts', () => {
      expect(store.pendingBlogPosts()).toHaveLength(1);
    });

    it('should compute pendingSocialPosts', () => {
      expect(store.pendingSocialPosts()).toHaveLength(1);
    });

    it('should compute totalPendingApprovals', () => {
      expect(store.totalPendingApprovals()).toBe(3); // 1 topic + 1 blog + 1 social
    });

    it('should compute filteredTopics with status filter', () => {
      store.setFilters({ status: 'approved' });

      expect(store.filteredTopics()).toHaveLength(1);
      expect(store.filteredTopics()[0].status).toBe('approved');
    });

    it('should compute filteredTopics with persona filter', () => {
      store.setFilters({ personaId: 'p1' });

      expect(store.filteredTopics()).toHaveLength(2);
    });

    it('should compute filteredTopics with month filter', () => {
      store.setFilters({ month: '2024-01' });

      expect(store.filteredTopics()).toHaveLength(2);
    });

    it('should compute filteredBlogPosts with status filter', () => {
      store.setFilters({ status: 'pending_approval' });

      expect(store.filteredBlogPosts()).toHaveLength(1);
    });

    it('should compute filteredSocialPosts with platform filter', () => {
      store.setFilters({ platform: 'facebook' });

      expect(store.filteredSocialPosts()).toHaveLength(1);
    });

    it('should compute filteredSocialPosts with non-matching platform', () => {
      store.setFilters({ platform: 'instagram' });

      expect(store.filteredSocialPosts()).toHaveLength(0);
    });
  });

  describe('reset', () => {
    it('should reset to initial state', async () => {
      contentServiceSpy.getTopics.mockResolvedValue([mockTopic]);
      await store.loadTopics('c1');

      store.reset();

      expect(store.topics()).toEqual([]);
      expect(store.blogPosts()).toEqual([]);
      expect(store.socialPosts()).toEqual([]);
      expect(store.filters()).toEqual({});
    });
  });

  describe('clearError', () => {
    it('should clear error', async () => {
      contentServiceSpy.getTopics.mockRejectedValue(new Error('Error'));
      await store.loadTopics('c1');

      expect(store.error()).toBeTruthy();

      store.clearError();

      expect(store.error()).toBeNull();
    });
  });
});
