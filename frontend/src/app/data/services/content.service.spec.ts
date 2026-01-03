import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ContentService } from './content.service';
import {
  Topic,
  BlogPost,
  SocialPost,
  CalendarEvent,
  ApiResponse,
} from '../../core/models';

describe('ContentService', () => {
  let service: ContentService;
  let httpMock: HttpTestingController;

  const mockTopic: Topic = {
    id: 't1',
    companyId: 'c1',
    personaId: 'p1',
    title: 'Test Topic',
    description: 'Topic description',
    keywords: ['test', 'topic'],
    month: '2024-01',
    status: 'pending_approval',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  };

  const mockBlogPost: BlogPost = {
    id: 'b1',
    companyId: 'c1',
    topicId: 't1',
    personaId: 'p1',
    title: 'Test Blog Post',
    content: '<p>Blog content</p>',
    excerpt: 'Blog excerpt',
    status: 'pending_approval',
    editedByMarketer: false,
    wordCount: 150,
    readingTime: 2,
    socialPostsCount: 0,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  };

  const mockSocialPost: SocialPost = {
    id: 's1',
    companyId: 'c1',
    blogPostId: 'b1',
    personaId: 'p1',
    platform: 'facebook',
    content: 'Social post content',
    hashtags: ['#test', '#content'],
    status: 'pending_approval',
    scheduledAt: '2024-01-15T10:00:00Z',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ContentService],
    });

    service = TestBed.inject(ContentService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Topics', () => {
    describe('getTopics', () => {
      it('should return list of topics for company', async () => {
        const mockResponse: ApiResponse<Topic[]> = {
          status: 'success',
          data: [mockTopic],
        };

        const promise = service.getTopics('c1');

        const req = httpMock.expectOne('/api/v1/content/topics/?companyId=c1');
        expect(req.request.method).toBe('GET');
        req.flush(mockResponse);

        const result = await promise;
        expect(result).toEqual([mockTopic]);
      });

      it('should filter topics by status', async () => {
        const mockResponse: ApiResponse<Topic[]> = {
          status: 'success',
          data: [mockTopic],
        };

        const promise = service.getTopics('c1', { status: 'pending_approval' });

        const req = httpMock.expectOne('/api/v1/content/topics/?companyId=c1&status=pending_approval');
        req.flush(mockResponse);

        await promise;
      });

      it('should filter topics by persona', async () => {
        const mockResponse: ApiResponse<Topic[]> = {
          status: 'success',
          data: [mockTopic],
        };

        const promise = service.getTopics('c1', { personaId: 'p1' });

        const req = httpMock.expectOne('/api/v1/content/topics/?companyId=c1&personaId=p1');
        req.flush(mockResponse);

        await promise;
      });

      it('should filter topics by month', async () => {
        const mockResponse: ApiResponse<Topic[]> = {
          status: 'success',
          data: [mockTopic],
        };

        const promise = service.getTopics('c1', { month: '2024-01' });

        const req = httpMock.expectOne('/api/v1/content/topics/?companyId=c1&month=2024-01');
        req.flush(mockResponse);

        await promise;
      });
    });

    describe('getTopic', () => {
      it('should return a single topic', fakeAsync(() => {
        service.getTopic('c1', 't1').subscribe((response) => {
          expect(response.status).toBe('success');
          expect(response.data).toEqual(mockTopic);
        });

        const req = httpMock.expectOne('/api/v1/content/topics/t1/?companyId=c1');
        expect(req.request.method).toBe('GET');
        req.flush({ status: 'success', data: mockTopic });

        tick();
      }));
    });

    describe('approveTopic', () => {
      it('should approve topic', fakeAsync(() => {
        service.approveTopic('c1', 't1').subscribe((response) => {
          expect(response.status).toBe('success');
          expect(response.data.status).toBe('approved');
        });

        const req = httpMock.expectOne('/api/v1/content/topics/t1/approve/?companyId=c1');
        expect(req.request.method).toBe('POST');
        req.flush({
          status: 'success',
          data: { ...mockTopic, status: 'approved' },
        });

        tick();
      }));
    });

    describe('rejectTopic', () => {
      it('should reject topic with feedback', fakeAsync(() => {
        const reason = 'Needs revision';

        service.rejectTopic('c1', 't1', reason).subscribe((response) => {
          expect(response.data.status).toBe('rejected');
        });

        const req = httpMock.expectOne('/api/v1/content/topics/t1/reject/?companyId=c1');
        expect(req.request.body).toEqual({ reason });
        req.flush({
          status: 'success',
          data: { ...mockTopic, status: 'rejected' },
        });

        tick();
      }));
    });

    describe('regenerateTopic', () => {
      it('should regenerate topic', fakeAsync(() => {
        service.regenerateTopic('c1', 't1', 'Make it more creative').subscribe((response) => {
          expect(response.status).toBe('success');
        });

        const req = httpMock.expectOne('/api/v1/ai/topics/t1/regenerate/?companyId=c1');
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual({ feedback: 'Make it more creative' });
        req.flush({ status: 'success', data: mockTopic });

        tick();
      }));
    });
  });

  describe('Blog Posts', () => {
    describe('getBlogPosts', () => {
      it('should return list of blog posts for company', async () => {
        const mockResponse: ApiResponse<BlogPost[]> = {
          status: 'success',
          data: [mockBlogPost],
        };

        const promise = service.getBlogPosts('c1');

        const req = httpMock.expectOne('/api/v1/content/blog-posts/?companyId=c1');
        expect(req.request.method).toBe('GET');
        req.flush(mockResponse);

        const result = await promise;
        expect(result).toEqual([mockBlogPost]);
      });
    });

    describe('getBlogPost', () => {
      it('should return a single blog post', fakeAsync(() => {
        service.getBlogPost('c1', 'b1').subscribe((response) => {
          expect(response.status).toBe('success');
          expect(response.data).toEqual(mockBlogPost);
        });

        const req = httpMock.expectOne('/api/v1/content/blog-posts/b1/?companyId=c1');
        expect(req.request.method).toBe('GET');
        req.flush({ status: 'success', data: mockBlogPost });

        tick();
      }));
    });

    describe('approveBlogPost', () => {
      it('should approve blog post', fakeAsync(() => {
        service.approveBlogPost('c1', 'b1').subscribe((response) => {
          expect(response.data.status).toBe('approved');
        });

        const req = httpMock.expectOne('/api/v1/content/blog-posts/b1/approve/?companyId=c1');
        expect(req.request.method).toBe('POST');
        req.flush({
          status: 'success',
          data: { ...mockBlogPost, status: 'approved' },
        });

        tick();
      }));
    });

    describe('updateBlogPost', () => {
      it('should update blog post', fakeAsync(() => {
        const updateData = { title: 'Updated Title' };

        service.updateBlogPost('c1', 'b1', updateData).subscribe((response) => {
          expect(response.data.title).toBe('Updated Title');
        });

        const req = httpMock.expectOne('/api/v1/content/blog-posts/b1/?companyId=c1');
        expect(req.request.method).toBe('PATCH');
        req.flush({
          status: 'success',
          data: { ...mockBlogPost, title: 'Updated Title' },
        });

        tick();
      }));
    });
  });

  describe('Social Posts', () => {
    describe('getSocialPosts', () => {
      it('should return list of social posts for company', async () => {
        const mockResponse: ApiResponse<SocialPost[]> = {
          status: 'success',
          data: [mockSocialPost],
        };

        const promise = service.getSocialPosts('c1');

        const req = httpMock.expectOne('/api/v1/content/social-posts/?companyId=c1');
        req.flush(mockResponse);

        const result = await promise;
        expect(result).toEqual([mockSocialPost]);
      });

      it('should filter by platform', async () => {
        const mockResponse: ApiResponse<SocialPost[]> = {
          status: 'success',
          data: [mockSocialPost],
        };

        const promise = service.getSocialPosts('c1', { platform: 'facebook' });

        const req = httpMock.expectOne('/api/v1/content/social-posts/?companyId=c1&platform=facebook');
        req.flush(mockResponse);

        await promise;
      });
    });

    describe('approveSocialPost', () => {
      it('should approve social post', fakeAsync(() => {
        service.approveSocialPost('c1', 's1').subscribe((response) => {
          expect(response.data.status).toBe('scheduled');
        });

        const req = httpMock.expectOne('/api/v1/content/social-posts/s1/approve/?companyId=c1');
        req.flush({
          status: 'success',
          data: { ...mockSocialPost, status: 'scheduled' },
        });

        tick();
      }));
    });
  });

  describe('Calendar', () => {
    it('should get calendar events', fakeAsync(() => {
      const mockEvents: CalendarEvent[] = [
        {
          id: 'e1',
          date: '2024-01-15',
          type: 'social_post',
          title: 'Facebook Post',
          platform: 'facebook',
          status: 'scheduled',
        },
      ];

      service.getCalendarEvents('c1', '2024-01').subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.data).toEqual(mockEvents);
      });

      const req = httpMock.expectOne('/api/v1/content/calendar/?companyId=c1&month=2024-01');
      expect(req.request.method).toBe('GET');
      req.flush({ status: 'success', data: mockEvents });

      tick();
    }));
  });
});
