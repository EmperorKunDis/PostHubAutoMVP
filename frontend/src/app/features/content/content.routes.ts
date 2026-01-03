import { Routes } from '@angular/router';

export const CONTENT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./content-calendar/content-calendar.component').then(
        (m) => m.ContentCalendarComponent
      ),
  },
  {
    path: 'topics',
    loadComponent: () =>
      import('./topic-list/topic-list.component').then(
        (m) => m.TopicListComponent
      ),
  },
  {
    path: 'topics/new',
    redirectTo: 'topics',
    pathMatch: 'full',
  },
  {
    path: 'topics/:id',
    loadComponent: () =>
      import('./topic-detail/topic-detail.component').then(
        (m) => m.TopicDetailComponent
      ),
  },
  {
    path: 'blog-posts',
    loadComponent: () =>
      import('./blog-post-list/blog-post-list.component').then(
        (m) => m.BlogPostListComponent
      ),
  },
  {
    path: 'blog-posts/new',
    redirectTo: 'blog-posts',
    pathMatch: 'full',
  },
  {
    path: 'blog-posts/:id',
    loadComponent: () =>
      import('./blog-post-detail/blog-post-detail.component').then(
        (m) => m.BlogPostDetailComponent
      ),
  },
  {
    path: 'social-posts',
    loadComponent: () =>
      import('./social-post-list/social-post-list.component').then(
        (m) => m.SocialPostListComponent
      ),
  },
  {
    path: 'social-posts/:id',
    loadComponent: () =>
      import('./social-post-detail/social-post-detail.component').then(
        (m) => m.SocialPostDetailComponent
      ),
  },
  {
    path: 'generate',
    redirectTo: '',
    pathMatch: 'full',
  },
];
