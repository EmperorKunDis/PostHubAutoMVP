import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal,
  computed,
  effect,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ContentStore } from '../../../core/stores/content.store';
import { CompanyStore } from '../../../core/stores/company.store';
import { SocialPost, SocialPlatform, ContentStatus } from '../../../core/models';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { PhSkeletonComponent } from '../../../shared/components/ui/ph-skeleton/ph-skeleton.component';
import { PhEmptyStateComponent } from '../../../shared/components/patterns/ph-empty-state/ph-empty-state.component';
import { PhAlertComponent } from '../../../shared/components/ui/ph-alert/ph-alert.component';
import { PhTabsComponent, PhTabItem } from '../../../shared/components/ui/ph-tabs/ph-tabs.component';

// Platform character limits
const PLATFORM_LIMITS: Record<SocialPlatform, number> = {
  twitter: 280,
  facebook: 63206,
  instagram: 2200,
  linkedin: 3000,
  tiktok: 2200,
};

@Component({
  selector: 'app-social-post-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    StatusBadgeComponent,
    PhSkeletonComponent,
    PhEmptyStateComponent,
    PhAlertComponent,
    PhTabsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div class="flex items-center gap-4">
          <a
            routerLink="/app/content"
            class="p-2 text-secondary-400 hover:text-white hover:bg-secondary-700 rounded-lg transition-colors"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </a>
          <div>
            <h1 class="text-2xl font-bold text-white">Social posty</h1>
            <p class="text-secondary-400 mt-1">
              Prispevky pro socialni site
            </p>
          </div>
        </div>

        <!-- Filters -->
        <div class="flex items-center gap-2">
          <select
            [ngModel]="statusFilter()"
            (ngModelChange)="statusFilter.set($event); applyFilters()"
            class="px-3 py-2 bg-secondary-700 border border-secondary-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Vsechny statusy</option>
            <option value="pending_approval">Ke schvaleni</option>
            <option value="approved">Schvaleno</option>
            <option value="scheduled">Naplanovano</option>
            <option value="published">Publikovano</option>
          </select>
        </div>
      </div>

      <!-- Platform Tabs -->
      <ph-tabs
        [tabs]="platformTabs"
        [activeTab]="activePlatform()"
        variant="pills"
        (tabChange)="onPlatformChange($event)"
      />

      <!-- Platform Stats -->
      <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
        @for (platform of allPlatforms; track platform) {
          <button
            type="button"
            (click)="activePlatform.set(platform)"
            class="bg-secondary-800 rounded-xl border border-secondary-700 p-4 text-left transition-colors"
            [class.ring-2]="activePlatform() === platform"
            [class.ring-primary-500]="activePlatform() === platform"
          >
            <div class="flex items-center gap-2 mb-2">
              <span [innerHTML]="getPlatformIcon(platform)" class="w-5 h-5" [class]="getPlatformTextClass(platform)"></span>
              <span class="text-white text-sm font-medium">{{ getPlatformLabel(platform) }}</span>
            </div>
            <p class="text-2xl font-bold text-white">{{ getPlatformCount(platform) }}</p>
            <p class="text-secondary-400 text-xs mt-1">
              Limit: {{ getPlatformLimit(platform) }} znaku
            </p>
          </button>
        }
      </div>

      <!-- Error Alert -->
      @if (contentStore.error()) {
        <ph-alert type="error" [title]="'Chyba'">
          <div class="flex items-center justify-between">
            <span>{{ contentStore.error() }}</span>
            <button
              type="button"
              (click)="retry()"
              class="ml-4 px-3 py-1 bg-danger-600 hover:bg-danger-700 text-white text-sm rounded-lg transition-colors"
            >
              Zkusit znovu
            </button>
          </div>
        </ph-alert>
      }

      @if (contentStore.loading()) {
        <!-- Loading Skeletons -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          @for (i of [1, 2, 3, 4, 5, 6]; track i) {
            <div class="bg-secondary-800 rounded-xl border border-secondary-700 overflow-hidden">
              <div class="px-4 py-2">
                <ph-skeleton width="120px" height="20px" />
              </div>
              <div class="p-4">
                <ph-skeleton width="100%" height="80px" />
                <div class="mt-3">
                  <ph-skeleton width="60%" height="14px" />
                </div>
              </div>
              <div class="px-4 py-3 border-t border-secondary-700">
                <ph-skeleton width="80px" height="12px" />
              </div>
            </div>
          }
        </div>
      } @else if (filteredPosts().length === 0) {
        <ph-empty-state
          variant="card"
          size="lg"
          title="Zadne social posty"
          [description]="emptyStateMessage()"
          actionLabel="Zobrazit vsechny prispevky"
          (actionClick)="clearFilters()"
        />
      } @else {
        <!-- Social Posts Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          @for (post of filteredPosts(); track post.id) {
            <a
              [routerLink]="['/app/content/social-posts', post.id]"
              class="bg-secondary-800 rounded-xl border border-secondary-700 overflow-hidden hover:border-primary-500/50 transition-colors group"
            >
              <!-- Platform Header -->
              <div
                class="px-4 py-2 flex items-center justify-between"
                [ngClass]="getPlatformHeaderClasses(post.platform)"
              >
                <div class="flex items-center gap-2">
                  <span [innerHTML]="getPlatformIcon(post.platform)" class="w-5 h-5"></span>
                  <span class="font-medium text-sm">{{ getPlatformLabel(post.platform) }}</span>
                </div>
                <app-status-badge [status]="post.status" [showDot]="false" />
              </div>

              <!-- Content Preview -->
              <div class="p-4 flex-1">
                <p class="text-secondary-300 text-sm line-clamp-4">
                  {{ post.content }}
                </p>

                <!-- Character Count Indicator -->
                <div class="mt-3 flex items-center gap-2">
                  <div class="flex-1 h-1 bg-secondary-700 rounded-full overflow-hidden">
                    <div
                      class="h-full rounded-full transition-all"
                      [style.width.%]="getCharacterPercentage(post)"
                      [class.bg-success-500]="getCharacterPercentage(post) <= 80"
                      [class.bg-warning-500]="getCharacterPercentage(post) > 80 && getCharacterPercentage(post) <= 100"
                      [class.bg-danger-500]="getCharacterPercentage(post) > 100"
                    ></div>
                  </div>
                  <span
                    class="text-xs"
                    [class.text-success-400]="getCharacterPercentage(post) <= 80"
                    [class.text-warning-400]="getCharacterPercentage(post) > 80 && getCharacterPercentage(post) <= 100"
                    [class.text-danger-400]="getCharacterPercentage(post) > 100"
                  >
                    {{ post.content.length }}/{{ getPlatformLimit(post.platform) }}
                  </span>
                </div>

                <!-- Hashtags -->
                @if (post.hashtags && post.hashtags.length > 0) {
                  <div class="mt-3 text-primary-400 text-sm">
                    {{ formatHashtags(post.hashtags) }}
                    @if (post.hashtags.length > 3) {
                      <span class="text-secondary-500">+{{ post.hashtags.length - 3 }}</span>
                    }
                  </div>
                }

                <!-- Media Preview -->
                @if (post.imageUrl || post.videoUrl) {
                  <div class="mt-3 flex items-center gap-2">
                    @if (post.imageUrl) {
                      <span class="px-2 py-1 bg-secondary-700 text-secondary-400 text-xs rounded flex items-center gap-1">
                        <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Obrazek
                      </span>
                    }
                    @if (post.videoUrl) {
                      <span class="px-2 py-1 bg-secondary-700 text-secondary-400 text-xs rounded flex items-center gap-1">
                        <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        Video
                      </span>
                    }
                  </div>
                }
              </div>

              <!-- Footer -->
              <div class="px-4 py-3 bg-secondary-800/50 border-t border-secondary-700 flex items-center justify-between text-xs text-secondary-400">
                @if (post.scheduledAt) {
                  <span class="flex items-center gap-1">
                    <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {{ formatDate(post.scheduledAt) }}
                  </span>
                } @else {
                  <span>{{ formatDate(post.createdAt) }}</span>
                }
                <svg class="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </a>
          }
        </div>
      }
    </div>
  `,
})
export class SocialPostListComponent implements OnInit {
  contentStore = inject(ContentStore);
  companyStore = inject(CompanyStore);

  statusFilter = signal<ContentStatus | ''>('');
  activePlatform = signal<SocialPlatform | 'all'>('all');

  allPlatforms: SocialPlatform[] = ['facebook', 'instagram', 'linkedin', 'twitter', 'tiktok'];

  platformTabs: PhTabItem[] = [
    { id: 'all', label: 'Vsechny' },
    { id: 'facebook', label: 'Facebook' },
    { id: 'instagram', label: 'Instagram' },
    { id: 'linkedin', label: 'LinkedIn' },
    { id: 'twitter', label: 'X' },
    { id: 'tiktok', label: 'TikTok' },
  ];

  constructor() {
    effect(() => {
      const company = this.companyStore.currentCompany();
      if (company) {
        this.contentStore.loadSocialPosts(company.id);
      }
    });
  }

  ngOnInit(): void {
    const company = this.companyStore.currentCompany();
    if (company) {
      this.contentStore.loadSocialPosts(company.id);
    }
  }

  filteredPosts = computed(() => {
    let posts = this.contentStore.socialPosts();
    const status = this.statusFilter();
    const platform = this.activePlatform();

    if (status) {
      posts = posts.filter((p) => p.status === status);
    }
    if (platform !== 'all') {
      posts = posts.filter((p) => p.platform === platform);
    }

    return posts;
  });

  emptyStateMessage = computed(() => {
    if (this.statusFilter() || this.activePlatform() !== 'all') {
      return 'Pro zvolene filtry nebyly nalezeny zadne prispevky. Zkuste zmenit kriteria vyhledavani.';
    }
    return 'Pro tuto firmu zatim nebyly vygenerovany zadne prispevky.';
  });

  onPlatformChange(tab: PhTabItem): void {
    this.activePlatform.set(tab.id as SocialPlatform | 'all');
    this.applyFilters();
  }

  applyFilters(): void {
    const platform = this.activePlatform();
    this.contentStore.setFilters({
      status: (this.statusFilter() as ContentStatus) || undefined,
      platform: platform !== 'all' ? (platform as SocialPlatform) : undefined,
    });
  }

  clearFilters(): void {
    this.statusFilter.set('');
    this.activePlatform.set('all');
    this.contentStore.setFilters({});
  }

  retry(): void {
    const company = this.companyStore.currentCompany();
    if (company) {
      this.contentStore.clearError();
      this.contentStore.loadSocialPosts(company.id);
    }
  }

  getPlatformCount(platform: SocialPlatform): number {
    return this.contentStore.socialPosts().filter((p) => p.platform === platform).length;
  }

  getPlatformLimit(platform: SocialPlatform): number {
    return PLATFORM_LIMITS[platform];
  }

  getCharacterPercentage(post: SocialPost): number {
    const limit = PLATFORM_LIMITS[post.platform];
    return (post.content.length / limit) * 100;
  }

  getPlatformLabel(platform: SocialPlatform): string {
    const labels: Record<SocialPlatform, string> = {
      facebook: 'Facebook',
      instagram: 'Instagram',
      linkedin: 'LinkedIn',
      twitter: 'X',
      tiktok: 'TikTok',
    };
    return labels[platform] || platform;
  }

  getPlatformTextClass(platform: SocialPlatform): string {
    const classes: Record<SocialPlatform, string> = {
      facebook: 'text-blue-400',
      instagram: 'text-pink-400',
      linkedin: 'text-blue-300',
      twitter: 'text-gray-300',
      tiktok: 'text-white',
    };
    return classes[platform] || 'text-secondary-300';
  }

  getPlatformHeaderClasses(platform: SocialPlatform): string {
    const classes: Record<SocialPlatform, string> = {
      facebook: 'bg-blue-600/20 text-blue-400',
      instagram: 'bg-pink-600/20 text-pink-400',
      linkedin: 'bg-blue-700/20 text-blue-300',
      twitter: 'bg-gray-700/20 text-gray-300',
      tiktok: 'bg-black/20 text-white',
    };
    return classes[platform] || 'bg-secondary-700 text-secondary-300';
  }

  getPlatformIcon(platform: SocialPlatform): string {
    const icons: Record<SocialPlatform, string> = {
      facebook: '<svg fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>',
      instagram: '<svg fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>',
      linkedin: '<svg fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
      twitter: '<svg fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
      tiktok: '<svg fill="currentColor" viewBox="0 0 24 24"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>',
    };
    return icons[platform] || '';
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('cs-CZ', {
      day: 'numeric',
      month: 'short',
    });
  }

  formatHashtags(hashtags: string[]): string {
    return hashtags.slice(0, 3).map((h) => '#' + h).join(' ');
  }
}
