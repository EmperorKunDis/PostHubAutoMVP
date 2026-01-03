export type ContentStatus = 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'published' | 'scheduled';

export type SocialPlatform = 'facebook' | 'instagram' | 'linkedin' | 'twitter' | 'tiktok';

export interface Topic {
  id: string;
  companyId: string;
  personaId: string;
  persona?: { id: string; name: string; avatarUrl?: string };
  month: string;
  title: string;
  description: string;
  keywords: string[];
  status: ContentStatus;
  rejectionReason?: string;
  blogPostId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BlogPost {
  id: string;
  companyId: string;
  topicId: string;
  personaId: string;
  persona?: { id: string; name: string; avatarUrl?: string };
  topic?: { id: string; title: string };
  title: string;
  content: string;
  excerpt: string;
  seoTitle?: string;
  seoDescription?: string;
  status: ContentStatus;
  rejectionReason?: string;
  editedByMarketer: boolean;
  wordCount: number;
  readingTime: number;
  socialPostsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface SocialPost {
  id: string;
  companyId: string;
  blogPostId: string;
  blogPost?: { id: string; title: string };
  personaId: string;
  persona?: { id: string; name: string; avatarUrl?: string };
  platform: SocialPlatform;
  content: string;
  hashtags: string[];
  imageUrl?: string;
  videoUrl?: string;
  status: ContentStatus;
  rejectionReason?: string;
  scheduledAt?: string;
  publishedAt?: string;
  engagementStats?: EngagementStats;
  createdAt: string;
  updatedAt: string;
}

export interface EngagementStats {
  likes: number;
  comments: number;
  shares: number;
  clicks: number;
  impressions: number;
}

export interface CalendarEvent {
  id: string;
  type: 'topic' | 'blog_post' | 'social_post';
  title: string;
  date: string;
  status: ContentStatus;
  platform?: SocialPlatform;
  personaName?: string;
}

export interface ApprovalAction {
  action: 'approve' | 'reject';
  reason?: string;
}

export interface ContentFilters {
  status?: ContentStatus;
  personaId?: string;
  month?: string;
  platform?: SocialPlatform;
}
