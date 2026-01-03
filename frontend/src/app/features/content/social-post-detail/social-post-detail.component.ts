import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ContentService } from '../../../data/services/content.service';
import { SocialPost, SocialPlatform } from '../../../core/models';
import { CompanyStore } from '../../../core/stores/company.store';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { ApprovalActionsComponent } from '../../../shared/components/approval-actions/approval-actions.component';
import { PhSkeletonComponent } from '../../../shared/components/ui/ph-skeleton/ph-skeleton.component';
import { PhAlertComponent } from '../../../shared/components/ui/ph-alert/ph-alert.component';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

// Platform character limits
const PLATFORM_LIMITS: Record<SocialPlatform, number> = {
  twitter: 280,
  facebook: 63206,
  instagram: 2200,
  linkedin: 3000,
  tiktok: 2200,
};

@Component({
  selector: 'app-social-post-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    StatusBadgeComponent,
    ApprovalActionsComponent,
    PhSkeletonComponent,
    PhAlertComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <a
            routerLink="/app/content/social-posts"
            class="p-2 text-secondary-400 hover:text-white hover:bg-secondary-700 rounded-lg transition-colors"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </a>
          <div class="flex-1">
            <h1 class="text-2xl font-bold text-white">Detail prispevku</h1>
          </div>
        </div>
      </div>

      <!-- Error Alert -->
      @if (error()) {
        <ph-alert type="error" [title]="'Chyba'">
          <div class="flex items-center justify-between">
            <span>{{ error() }}</span>
            <button
              type="button"
              (click)="loadPost()"
              class="ml-4 px-3 py-1 bg-danger-600 hover:bg-danger-700 text-white text-sm rounded-lg transition-colors"
            >
              Zkusit znovu
            </button>
          </div>
        </ph-alert>
      }

      @if (loading()) {
        <!-- Loading Skeleton -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
            <div class="flex items-center gap-2 mb-4">
              <ph-skeleton width="100px" height="24px" />
              <ph-skeleton width="80px" height="20px" />
            </div>
            <div class="space-y-3">
              @for (i of [1, 2, 3, 4]; track i) {
                <ph-skeleton width="100%" height="16px" />
              }
            </div>
          </div>
          <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
            <ph-skeleton width="120px" height="20px" />
            <div class="mt-4">
              <ph-skeleton variant="rectangular" width="100%" height="300px" />
            </div>
          </div>
        </div>
      } @else if (post()) {
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Editor Section -->
          <div class="space-y-6">
            <!-- Content Editor -->
            <div class="bg-secondary-800 rounded-xl border border-secondary-700 overflow-hidden">
              <!-- Platform Header -->
              <div
                class="px-6 py-3 flex items-center justify-between"
                [ngClass]="getPlatformHeaderClasses(post()!.platform)"
              >
                <div class="flex items-center gap-3">
                  <span [innerHTML]="getPlatformIcon(post()!.platform)" class="w-6 h-6"></span>
                  <span class="font-medium">{{ getPlatformLabel(post()!.platform) }}</span>
                </div>
                <app-status-badge [status]="post()!.status" />
              </div>

              <div class="p-6">
                <!-- Content -->
                <div class="relative">
                  <textarea
                    [value]="post()!.content"
                    readonly
                    rows="6"
                    class="w-full px-4 py-3 bg-secondary-700 border border-secondary-600 rounded-lg text-white placeholder-secondary-500 resize-none"
                  ></textarea>

                  <!-- Character Count -->
                  <div class="absolute bottom-3 right-3 flex items-center gap-2">
                    <div class="w-32 h-1.5 bg-secondary-600 rounded-full overflow-hidden">
                      <div
                        class="h-full rounded-full transition-all"
                        [style.width.%]="Math.min(characterPercentage(), 100)"
                        [class.bg-success-500]="characterPercentage() <= 80"
                        [class.bg-warning-500]="characterPercentage() > 80 && characterPercentage() <= 100"
                        [class.bg-danger-500]="characterPercentage() > 100"
                      ></div>
                    </div>
                    <span
                      class="text-sm font-medium"
                      [class.text-success-400]="characterPercentage() <= 80"
                      [class.text-warning-400]="characterPercentage() > 80 && characterPercentage() <= 100"
                      [class.text-danger-400]="characterPercentage() > 100"
                    >
                      {{ post()!.content.length }} / {{ getPlatformLimit(post()!.platform) }}
                    </span>
                  </div>
                </div>

                <!-- Hashtags -->
                @if (post()!.hashtags && post()!.hashtags.length > 0) {
                  <div class="mt-4">
                    <span class="block text-secondary-400 text-sm mb-2">Hashtahy</span>
                    <div class="flex flex-wrap gap-2">
                      @for (hashtag of post()!.hashtags; track hashtag) {
                        <span class="px-3 py-1 bg-primary-600/20 text-primary-400 text-sm rounded-full">
                          #{{ hashtag }}
                        </span>
                      }
                    </div>
                  </div>
                }

                <!-- Media -->
                <div class="mt-4 pt-4 border-t border-secondary-700">
                  <span class="block text-secondary-400 text-sm mb-3">Media</span>
                  @if (post()!.imageUrl || post()!.videoUrl) {
                    <div class="grid grid-cols-2 gap-4">
                      @if (post()!.imageUrl) {
                        <div class="relative aspect-video bg-secondary-700 rounded-lg overflow-hidden">
                          <img
                            [src]="post()!.imageUrl"
                            alt="Post image"
                            class="w-full h-full object-cover"
                          />
                        </div>
                      }
                      @if (post()!.videoUrl) {
                        <div class="relative aspect-video bg-secondary-700 rounded-lg overflow-hidden">
                          <video
                            [src]="post()!.videoUrl"
                            class="w-full h-full object-cover"
                            controls
                          ></video>
                        </div>
                      }
                    </div>
                  } @else {
                    <p class="text-secondary-500 text-sm">Zadne media pripojeny</p>
                  }
                </div>

                <!-- Rejection Reason -->
                @if (post()!.status === 'rejected' && post()!.rejectionReason) {
                  <div class="mt-4 p-4 bg-danger-500/10 border border-danger-500/30 rounded-lg">
                    <h4 class="text-danger-400 font-medium mb-2">Duvod zamitnuti</h4>
                    <p class="text-danger-400/80 text-sm">
                      {{ post()!.rejectionReason }}
                    </p>
                  </div>
                }
              </div>
            </div>

            <!-- Approval Actions -->
            @if (post()!.status === 'pending_approval') {
              <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
                <h3 class="text-white font-semibold mb-4">Akce</h3>
                <app-approval-actions
                  [loading]="actionLoading()"
                  [showRegenerate]="true"
                  (approved)="approve()"
                  (rejected)="reject($event)"
                  (regenerated)="regenerate()"
                />
              </div>
            }

            <!-- Metadata -->
            <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
              <h3 class="text-secondary-400 text-xs uppercase mb-4">Informace</h3>
              <div class="space-y-3 text-sm">
                <div class="flex justify-between">
                  <span class="text-secondary-400">Vytvoreno</span>
                  <span class="text-white">{{ formatDate(post()!.createdAt) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-secondary-400">Aktualizovano</span>
                  <span class="text-white">{{ formatDate(post()!.updatedAt) }}</span>
                </div>
                @if (post()!.scheduledAt) {
                  <div class="flex justify-between">
                    <span class="text-secondary-400">Naplanovano</span>
                    <span class="text-white">{{ formatDateTime(post()!.scheduledAt!) }}</span>
                  </div>
                }
                @if (post()!.blogPostId) {
                  <div class="pt-3 border-t border-secondary-700">
                    <a
                      [routerLink]="['/app/content/blog-posts', post()!.blogPostId]"
                      class="text-primary-400 hover:text-primary-300 text-sm flex items-center gap-2"
                    >
                      <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      Zobrazit zdrojovy clanek
                    </a>
                  </div>
                }
              </div>
            </div>
          </div>

          <!-- Live Preview -->
          <div class="space-y-6">
            <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
              <h3 class="text-white font-semibold mb-4 flex items-center gap-2">
                <svg class="w-5 h-5 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                Nahled prispevku
              </h3>

              <!-- Platform Preview -->
              <div [ngClass]="getPreviewContainerClasses(post()!.platform)">
                @switch (post()!.platform) {
                  @case ('facebook') {
                    <div class="bg-white rounded-lg overflow-hidden shadow-lg">
                      <div class="p-4 flex items-center gap-3 border-b border-gray-100">
                        <div class="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                          <span class="text-white font-bold">P</span>
                        </div>
                        <div>
                          <p class="font-semibold text-gray-900">PostHub</p>
                          <p class="text-xs text-gray-500">Now</p>
                        </div>
                      </div>
                      <div class="p-4">
                        <p class="text-gray-800 whitespace-pre-wrap">{{ post()!.content }}</p>
                        @if (post()!.hashtags && post()!.hashtags.length > 0) {
                          <p class="text-blue-600 mt-2">{{ formatHashtags(post()!.hashtags) }}</p>
                        }
                      </div>
                      @if (post()!.imageUrl) {
                        <img [src]="post()!.imageUrl" alt="" class="w-full" />
                      }
                    </div>
                  }
                  @case ('instagram') {
                    <div class="bg-white rounded-lg overflow-hidden shadow-lg max-w-[350px] mx-auto">
                      <div class="p-3 flex items-center gap-3">
                        <div class="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 p-[2px]">
                          <div class="w-full h-full bg-white rounded-full flex items-center justify-center">
                            <span class="text-xs font-bold text-gray-800">P</span>
                          </div>
                        </div>
                        <span class="font-semibold text-sm text-gray-900">posthub</span>
                      </div>
                      @if (post()!.imageUrl) {
                        <div class="aspect-square bg-gray-100">
                          <img [src]="post()!.imageUrl" alt="" class="w-full h-full object-cover" />
                        </div>
                      } @else {
                        <div class="aspect-square bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center">
                          <svg class="w-16 h-16 text-white/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      }
                      <div class="p-3">
                        <p class="text-sm text-gray-800">
                          <span class="font-semibold">posthub</span>
                          {{ ' ' }}{{ post()!.content.slice(0, 100) }}
                        </p>
                        @if (post()!.hashtags && post()!.hashtags.length > 0) {
                          <p class="text-sm text-blue-500 mt-1">{{ formatHashtags(post()!.hashtags) }}</p>
                        }
                      </div>
                    </div>
                  }
                  @case ('twitter') {
                    <div class="bg-black rounded-2xl overflow-hidden border border-gray-800">
                      <div class="p-4">
                        <div class="flex gap-3">
                          <div class="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
                            <span class="text-white font-bold text-sm">P</span>
                          </div>
                          <div class="flex-1">
                            <div class="flex items-center gap-1 mb-1">
                              <span class="font-bold text-white">PostHub</span>
                              <span class="text-gray-500">&#64;posthub - Now</span>
                            </div>
                            <p class="text-white whitespace-pre-wrap">{{ post()!.content }}</p>
                            @if (post()!.hashtags && post()!.hashtags.length > 0) {
                              <p class="text-blue-400 mt-1">{{ formatHashtags(post()!.hashtags) }}</p>
                            }
                            @if (post()!.imageUrl) {
                              <div class="mt-3 rounded-2xl overflow-hidden border border-gray-800">
                                <img [src]="post()!.imageUrl" alt="" class="w-full" />
                              </div>
                            }
                          </div>
                        </div>
                      </div>
                    </div>
                  }
                  @default {
                    <div class="bg-white rounded-lg p-4 shadow-lg">
                      <p class="text-gray-800 whitespace-pre-wrap">{{ post()!.content }}</p>
                      @if (post()!.hashtags && post()!.hashtags.length > 0) {
                        <p class="text-blue-600 mt-2">{{ formatHashtags(post()!.hashtags) }}</p>
                      }
                    </div>
                  }
                }
              </div>
            </div>

            <!-- Author -->
            @if (post()!.persona) {
              <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
                <h3 class="text-secondary-400 text-xs uppercase mb-4">Autor</h3>
                <div class="flex items-center gap-4">
                  <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
                    @if (post()!.persona!.avatarUrl) {
                      <img
                        [src]="post()!.persona!.avatarUrl"
                        [alt]="post()!.persona!.name"
                        class="w-full h-full rounded-xl object-cover"
                      />
                    } @else {
                      <span class="text-white font-bold text-lg">
                        {{ post()!.persona!.name.charAt(0) }}
                      </span>
                    }
                  </div>
                  <div>
                    <p class="text-white font-medium">{{ post()!.persona!.name }}</p>
                    <a
                      [routerLink]="['/app/personas', post()!.personaId]"
                      class="text-primary-400 hover:text-primary-300 text-sm"
                    >
                      Zobrazit profil
                    </a>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class SocialPostDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private contentService = inject(ContentService);
  private companyStore = inject(CompanyStore);
  private sanitizer = inject(DomSanitizer);

  Math = Math;

  post = signal<SocialPost | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);
  actionLoading = signal(false);

  private get companyId(): string {
    return this.companyStore.currentCompanyId() || '';
  }

  characterPercentage = computed(() => {
    const p = this.post();
    if (!p) return 0;
    const limit = PLATFORM_LIMITS[p.platform];
    return (p.content.length / limit) * 100;
  });

  ngOnInit(): void {
    this.loadPost();
  }

  async loadPost(): Promise<void> {
    const id = this.route.snapshot.params['id'];
    if (!id || !this.companyId) return;

    this.loading.set(true);
    this.error.set(null);
    try {
      const response = await this.contentService.getSocialPost(this.companyId, id).toPromise();
      if (response?.status === 'success') {
        this.post.set(response.data);
      }
    } catch {
      this.error.set('Nepodarilo se nacist prispevek. Zkuste to prosim znovu.');
    } finally {
      this.loading.set(false);
    }
  }

  async approve(): Promise<void> {
    const p = this.post();
    if (!p || !this.companyId) return;

    this.actionLoading.set(true);
    try {
      const response = await this.contentService
        .approveSocialPost(this.companyId, p.id)
        .toPromise();
      if (response?.status === 'success') {
        this.post.set(response.data);
      }
    } catch {
      this.error.set('Nepodarilo se schvalit prispevek.');
    } finally {
      this.actionLoading.set(false);
    }
  }

  async reject(reason: string): Promise<void> {
    const p = this.post();
    if (!p || !this.companyId) return;

    this.actionLoading.set(true);
    try {
      const response = await this.contentService
        .rejectSocialPost(this.companyId, p.id, reason)
        .toPromise();
      if (response?.status === 'success') {
        this.post.set(response.data);
      }
    } catch {
      this.error.set('Nepodarilo se zamitnout prispevek.');
    } finally {
      this.actionLoading.set(false);
    }
  }

  async regenerate(): Promise<void> {
    const p = this.post();
    if (!p || !this.companyId) return;

    this.actionLoading.set(true);
    try {
      const response = await this.contentService.regenerateSocialPost(this.companyId, p.id).toPromise();
      if (response?.status === 'success') {
        this.post.set(response.data);
      }
    } catch {
      this.error.set('Nepodarilo se pregenerovat prispevek.');
    } finally {
      this.actionLoading.set(false);
    }
  }

  getPlatformLimit(platform: SocialPlatform): number {
    return PLATFORM_LIMITS[platform];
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

  getPlatformHeaderClasses(platform: SocialPlatform): string {
    const classes: Record<SocialPlatform, string> = {
      facebook: 'bg-blue-600/30 text-blue-300',
      instagram: 'bg-pink-600/30 text-pink-300',
      linkedin: 'bg-blue-700/30 text-blue-200',
      twitter: 'bg-gray-600/30 text-gray-300',
      tiktok: 'bg-black/30 text-white',
    };
    return classes[platform] || 'bg-secondary-700 text-secondary-300';
  }

  getPreviewContainerClasses(platform: SocialPlatform): string {
    const base = 'rounded-lg p-4';
    const classes: Record<SocialPlatform, string> = {
      facebook: `${base} bg-gray-100`,
      instagram: `${base} bg-gradient-to-br from-purple-100 to-pink-100`,
      linkedin: `${base} bg-gray-100`,
      twitter: `${base} bg-gray-900`,
      tiktok: `${base} bg-black`,
    };
    return classes[platform] || base;
  }

  getPlatformIcon(platform: SocialPlatform): SafeHtml {
    const icons: Record<SocialPlatform, string> = {
      facebook: '<svg fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>',
      instagram: '<svg fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>',
      linkedin: '<svg fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
      twitter: '<svg fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
      tiktok: '<svg fill="currentColor" viewBox="0 0 24 24"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>',
    };
    return this.sanitizer.bypassSecurityTrustHtml(icons[platform] || '');
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('cs-CZ', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  formatDateTime(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('cs-CZ', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  formatHashtags(hashtags: string[]): string {
    return hashtags.map((h) => '#' + h).join(' ');
  }
}
