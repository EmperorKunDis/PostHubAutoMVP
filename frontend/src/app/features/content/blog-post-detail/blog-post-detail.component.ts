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
import { BlogPost } from '../../../core/models';
import { CompanyStore } from '../../../core/stores/company.store';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { ApprovalActionsComponent } from '../../../shared/components/approval-actions/approval-actions.component';
import { PhSkeletonComponent } from '../../../shared/components/ui/ph-skeleton/ph-skeleton.component';
import { PhAlertComponent } from '../../../shared/components/ui/ph-alert/ph-alert.component';
import { sanitizeHtml } from '../../../shared/utils/sanitize';

@Component({
  selector: 'app-blog-post-detail',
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
            routerLink="/app/content/blog-posts"
            class="p-2 text-secondary-400 hover:text-white hover:bg-secondary-700 rounded-lg transition-colors"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </a>
          <div class="flex-1">
            <h1 class="text-2xl font-bold text-white">Detail clanku</h1>
          </div>
        </div>

        <!-- View Mode Toggle -->
        @if (post()) {
          <div class="flex items-center gap-2">
            <button
              type="button"
              (click)="previewMode.set(false)"
              class="px-3 py-2 rounded-lg text-sm font-medium transition-colors"
              [class.bg-secondary-700]="!previewMode()"
              [class.text-white]="!previewMode()"
              [class.text-secondary-400]="previewMode()"
            >
              <svg class="w-4 h-4 inline mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Editor
            </button>
            <button
              type="button"
              (click)="previewMode.set(true)"
              class="px-3 py-2 rounded-lg text-sm font-medium transition-colors"
              [class.bg-secondary-700]="previewMode()"
              [class.text-white]="previewMode()"
              [class.text-secondary-400]="!previewMode()"
            >
              <svg class="w-4 h-4 inline mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              Nahled
            </button>
          </div>
        }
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
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="lg:col-span-2 space-y-6">
            <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
              <div class="flex items-center gap-2 mb-4">
                <ph-skeleton width="100px" height="24px" />
                <ph-skeleton width="80px" height="20px" />
              </div>
              <ph-skeleton width="90%" height="32px" />
              <div class="mt-6 space-y-3">
                @for (i of [1, 2, 3, 4, 5]; track i) {
                  <ph-skeleton width="100%" height="16px" />
                }
              </div>
            </div>
          </div>
          <div class="space-y-6">
            <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
              <ph-skeleton width="60px" height="12px" />
              <div class="mt-4 space-y-3">
                @for (i of [1, 2, 3]; track i) {
                  <ph-skeleton width="100%" height="14px" />
                }
              </div>
            </div>
          </div>
        </div>
      } @else if (post()) {
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Main Content -->
          <div class="lg:col-span-2 space-y-6">
            @if (previewMode()) {
              <!-- Preview Mode -->
              <div class="bg-white rounded-xl p-8">
                <h1 class="text-3xl font-bold text-gray-900 mb-6">
                  {{ post()!.title }}
                </h1>
                <div
                  class="prose prose-lg max-w-none text-gray-800"
                  [innerHTML]="sanitizedContent()"
                ></div>
              </div>
            } @else {
              <!-- Editor Mode -->
              <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
                <div class="flex items-center gap-2 mb-4">
                  <app-status-badge [status]="post()!.status" />
                  @if (post()!.editedByMarketer) {
                    <span class="px-2 py-0.5 bg-secondary-700 text-secondary-400 text-xs rounded-full">
                      Editovano marketerem
                    </span>
                  }
                </div>

                <h2 class="text-2xl font-bold text-white mb-4">
                  {{ post()!.title }}
                </h2>

                <!-- Rich Text Toolbar (display only, no editing) -->
                <div class="flex items-center gap-1 p-2 bg-secondary-700 rounded-lg mb-4">
                  <button type="button" class="p-2 text-secondary-400 hover:text-white rounded" disabled>
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 12h12" />
                    </svg>
                  </button>
                  <button type="button" class="p-2 text-secondary-400 hover:text-white rounded font-bold" disabled>B</button>
                  <button type="button" class="p-2 text-secondary-400 hover:text-white rounded italic" disabled>I</button>
                  <button type="button" class="p-2 text-secondary-400 hover:text-white rounded underline" disabled>U</button>
                  <div class="w-px h-6 bg-secondary-600 mx-1"></div>
                  <button type="button" class="p-2 text-secondary-400 hover:text-white rounded" disabled>
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h8m-8 6h16" />
                    </svg>
                  </button>
                  <button type="button" class="p-2 text-secondary-400 hover:text-white rounded" disabled>
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  </button>
                  <div class="w-px h-6 bg-secondary-600 mx-1"></div>
                  <button type="button" class="p-2 text-secondary-400 hover:text-white rounded" disabled>
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                  </button>
                  <button type="button" class="p-2 text-secondary-400 hover:text-white rounded" disabled>
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </button>
                </div>

                <!-- Content -->
                <div
                  class="prose prose-invert prose-secondary max-w-none min-h-[300px] p-4 bg-secondary-700/50 rounded-lg border border-secondary-600"
                  [innerHTML]="sanitizedContent()"
                ></div>

                <!-- Word/Character Count -->
                <div class="flex items-center justify-between mt-4 pt-4 border-t border-secondary-700">
                  <div class="flex items-center gap-6 text-sm text-secondary-400">
                    <span class="flex items-center gap-2">
                      <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <strong class="text-white">{{ post()!.wordCount }}</strong> slov
                    </span>
                    <span class="flex items-center gap-2">
                      <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <strong class="text-white">{{ characterCount() }}</strong> znaku
                    </span>
                    <span class="flex items-center gap-2">
                      <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <strong class="text-white">{{ post()!.readingTime }}</strong> min cteni
                    </span>
                  </div>
                </div>

                <!-- Rejection Reason -->
                @if (post()!.status === 'rejected' && post()!.rejectionReason) {
                  <div class="mt-6 p-4 bg-danger-500/10 border border-danger-500/30 rounded-lg">
                    <h4 class="text-danger-400 font-medium mb-2">Duvod zamitnuti</h4>
                    <p class="text-danger-400/80 text-sm">
                      {{ post()!.rejectionReason }}
                    </p>
                  </div>
                }
              </div>

              <!-- SEO Section -->
              <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
                <h3 class="text-white font-semibold mb-4 flex items-center gap-2">
                  <svg class="w-5 h-5 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  SEO Metadata
                </h3>
                <div class="space-y-4">
                  <div>
                    <label for="seoTitle" class="block text-secondary-400 text-sm mb-2">SEO Title</label>
                    <div class="flex items-center gap-2">
                      <input
                        type="text"
                        id="seoTitle"
                        [value]="post()!.seoTitle || ''"
                        readonly
                        class="flex-1 px-3 py-2 bg-secondary-700 border border-secondary-600 rounded-lg text-white placeholder-secondary-500"
                        placeholder="Zadejte SEO title..."
                      />
                      <span
                        class="text-xs px-2 py-1 rounded"
                        [class.text-success-400]="seoTitleLength() <= 60"
                        [class.bg-success-900]="seoTitleLength() <= 60"
                        [class.text-warning-400]="seoTitleLength() > 60"
                        [class.bg-warning-900]="seoTitleLength() > 60"
                      >
                        {{ seoTitleLength() }}/60
                      </span>
                    </div>
                  </div>
                  <div>
                    <label for="metaDescription" class="block text-secondary-400 text-sm mb-2">Meta Description</label>
                    <div class="flex items-start gap-2">
                      <textarea
                        id="metaDescription"
                        [value]="post()!.seoDescription || ''"
                        readonly
                        rows="3"
                        class="flex-1 px-3 py-2 bg-secondary-700 border border-secondary-600 rounded-lg text-white placeholder-secondary-500 resize-none"
                        placeholder="Zadejte meta description..."
                      ></textarea>
                      <span
                        class="text-xs px-2 py-1 rounded"
                        [class.text-success-400]="seoDescriptionLength() <= 160"
                        [class.bg-success-900]="seoDescriptionLength() <= 160"
                        [class.text-warning-400]="seoDescriptionLength() > 160"
                        [class.bg-warning-900]="seoDescriptionLength() > 160"
                      >
                        {{ seoDescriptionLength() }}/160
                      </span>
                    </div>
                  </div>

                  <!-- SEO Preview -->
                  <div class="p-4 bg-white rounded-lg">
                    <p class="text-xs text-gray-500 mb-2">Nahled ve vyhledavaci</p>
                    <p class="text-blue-600 text-lg font-medium hover:underline cursor-pointer">
                      {{ post()!.seoTitle || post()!.title }}
                    </p>
                    <p class="text-green-700 text-sm">example.com/blog/{{ post()!.id.slice(0, 8) }}</p>
                    <p class="text-gray-600 text-sm mt-1">
                      {{ post()!.seoDescription || post()!.excerpt }}
                    </p>
                  </div>
                </div>
              </div>
            }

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

            <!-- Social Posts -->
            @if (post()!.socialPostsCount > 0) {
              <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
                <h3 class="text-white font-semibold mb-4">
                  Social posty ({{ post()!.socialPostsCount }})
                </h3>
                <a
                  routerLink="/app/content/social-posts"
                  class="inline-flex items-center gap-2 text-primary-400 hover:text-primary-300"
                >
                  Zobrazit vsechny social posty
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                  </svg>
                </a>
              </div>
            }
          </div>

          <!-- Sidebar -->
          <div class="space-y-6">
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

            <!-- Topic -->
            @if (post()!.topic) {
              <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
                <h3 class="text-secondary-400 text-xs uppercase mb-4">Tema</h3>
                <a
                  [routerLink]="['/app/content/topics', post()!.topicId]"
                  class="flex items-center gap-3 p-3 bg-secondary-700 hover:bg-secondary-600 rounded-lg transition-colors"
                >
                  <div class="w-10 h-10 bg-primary-600/20 rounded-lg flex items-center justify-center">
                    <svg class="w-5 h-5 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                  </div>
                  <div>
                    <p class="text-white font-medium line-clamp-1">{{ post()!.topic!.title }}</p>
                    <p class="text-secondary-400 text-sm">Zobrazit tema</p>
                  </div>
                </a>
              </div>
            }

            <!-- Stats -->
            <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
              <h3 class="text-secondary-400 text-xs uppercase mb-4">Statistiky</h3>
              <div class="space-y-3 text-sm">
                <div class="flex justify-between">
                  <span class="text-secondary-400">Pocet slov</span>
                  <span class="text-white font-medium">{{ post()!.wordCount }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-secondary-400">Doba cteni</span>
                  <span class="text-white font-medium">{{ post()!.readingTime }} min</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-secondary-400">Social posty</span>
                  <span class="text-white font-medium">{{ post()!.socialPostsCount }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-secondary-400">Pocet znaku</span>
                  <span class="text-white font-medium">{{ characterCount() }}</span>
                </div>
              </div>
            </div>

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
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class BlogPostDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private contentService = inject(ContentService);
  private companyStore = inject(CompanyStore);

  post = signal<BlogPost | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);
  actionLoading = signal(false);
  previewMode = signal(false);

  private get companyId(): string {
    return this.companyStore.currentCompanyId() || '';
  }

  sanitizedContent = computed<string>(() => {
    const p = this.post();
    if (!p?.content) return '';
    return sanitizeHtml(p.content);
  });

  characterCount = computed(() => {
    const p = this.post();
    if (!p?.content) return 0;
    return p.content.replace(/<[^>]*>/g, '').length;
  });

  seoTitleLength = computed(() => {
    const p = this.post();
    return p?.seoTitle?.length || 0;
  });

  seoDescriptionLength = computed(() => {
    const p = this.post();
    return p?.seoDescription?.length || 0;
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
      const response = await this.contentService.getBlogPost(this.companyId, id).toPromise();
      if (response?.status === 'success') {
        this.post.set(response.data);
      }
    } catch {
      this.error.set('Nepodarilo se nacist clanek. Zkuste to prosim znovu.');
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
        .approveBlogPost(this.companyId, p.id)
        .toPromise();
      if (response?.status === 'success') {
        this.post.set(response.data);
      }
    } catch {
      this.error.set('Nepodarilo se schvalit clanek.');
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
        .rejectBlogPost(this.companyId, p.id, reason)
        .toPromise();
      if (response?.status === 'success') {
        this.post.set(response.data);
      }
    } catch {
      this.error.set('Nepodarilo se zamitnout clanek.');
    } finally {
      this.actionLoading.set(false);
    }
  }

  async regenerate(): Promise<void> {
    const p = this.post();
    if (!p || !this.companyId) return;

    this.actionLoading.set(true);
    try {
      const response = await this.contentService.regenerateBlogPost(this.companyId, p.id).toPromise();
      if (response?.status === 'success') {
        this.post.set(response.data);
      }
    } catch {
      this.error.set('Nepodarilo se pregenerovat clanek.');
    } finally {
      this.actionLoading.set(false);
    }
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('cs-CZ', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }
}
