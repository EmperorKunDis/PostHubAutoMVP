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
import { ContentService } from '../../../data/services/content.service';
import { ContentStore } from '../../../core/stores/content.store';
import { Topic } from '../../../core/models';
import { CompanyStore } from '../../../core/stores/company.store';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { ApprovalActionsComponent } from '../../../shared/components/approval-actions/approval-actions.component';
import { PhSkeletonComponent } from '../../../shared/components/ui/ph-skeleton/ph-skeleton.component';
import { PhAlertComponent } from '../../../shared/components/ui/ph-alert/ph-alert.component';

@Component({
  selector: 'app-topic-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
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
            routerLink="/app/content/topics"
            class="p-2 text-secondary-400 hover:text-white hover:bg-secondary-700 rounded-lg transition-colors"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </a>
          <div class="flex-1">
            <h1 class="text-2xl font-bold text-white">Detail tematu</h1>
          </div>
        </div>

        <!-- Calendar Link -->
        @if (topic()) {
          <a
            [routerLink]="['/app/content']"
            [queryParams]="{ month: topic()!.month }"
            class="flex items-center gap-2 px-3 py-2 text-secondary-400 hover:text-white hover:bg-secondary-700 rounded-lg transition-colors"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span class="text-sm">Zobrazit v kalendari</span>
          </a>
        }
      </div>

      <!-- Error Alert -->
      @if (error()) {
        <ph-alert type="error" [title]="'Chyba'">
          <div class="flex items-center justify-between">
            <span>{{ error() }}</span>
            <button
              type="button"
              (click)="loadTopic()"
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
              <ph-skeleton width="80%" height="32px" />
              <div class="mt-4 space-y-2">
                <ph-skeleton width="100%" height="16px" />
                <ph-skeleton width="90%" height="16px" />
                <ph-skeleton width="85%" height="16px" />
              </div>
              <div class="mt-6 pt-6 border-t border-secondary-700">
                <ph-skeleton width="120px" height="16px" />
                <div class="flex flex-wrap gap-2 mt-3">
                  @for (i of [1, 2, 3, 4]; track i) {
                    <ph-skeleton width="80px" height="28px" />
                  }
                </div>
              </div>
            </div>
          </div>
          <div class="space-y-6">
            <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
              <ph-skeleton width="60px" height="12px" />
              <div class="flex items-center gap-4 mt-4">
                <ph-skeleton variant="rectangular" width="56px" height="56px" />
                <div class="space-y-2">
                  <ph-skeleton width="100px" height="16px" />
                  <ph-skeleton width="80px" height="14px" />
                </div>
              </div>
            </div>
          </div>
        </div>
      } @else if (topic()) {
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Main Content -->
          <div class="lg:col-span-2 space-y-6">
            <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
              <div class="flex items-center gap-2 mb-4">
                <app-status-badge [status]="topic()!.status" />
                <span class="text-secondary-400 text-sm">
                  {{ formatMonth(topic()!.month) }}
                </span>
              </div>

              <h2 class="text-2xl font-bold text-white mb-4">
                {{ topic()!.title }}
              </h2>

              <p class="text-secondary-300 leading-relaxed">
                {{ topic()!.description }}
              </p>

              <!-- Keywords -->
              @if (topic()!.keywords && topic()!.keywords.length > 0) {
                <div class="mt-6 pt-6 border-t border-secondary-700">
                  <h4 class="text-secondary-400 text-xs uppercase mb-3">Klicova slova</h4>
                  <div class="flex flex-wrap gap-2">
                    @for (keyword of topic()!.keywords; track keyword) {
                      <span class="px-3 py-1 bg-secondary-700 text-secondary-300 text-sm rounded-full">
                        {{ keyword }}
                      </span>
                    }
                  </div>
                </div>
              }

              <!-- Rejection Reason -->
              @if (topic()!.status === 'rejected' && topic()!.rejectionReason) {
                <div class="mt-6 p-4 bg-danger-500/10 border border-danger-500/30 rounded-lg">
                  <h4 class="text-danger-400 font-medium mb-2">Duvod zamitnuti</h4>
                  <p class="text-danger-400/80 text-sm">
                    {{ topic()!.rejectionReason }}
                  </p>
                </div>
              }
            </div>

            <!-- Approval Actions -->
            @if (topic()!.status === 'pending_approval') {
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

            <!-- Related Content Section -->
            @if (topic()!.blogPostId || relatedContent().length > 0) {
              <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
                <h3 class="text-white font-semibold mb-4">Souvisejici obsah</h3>
                <div class="space-y-3">
                  @if (topic()!.blogPostId) {
                    <a
                      [routerLink]="['/app/content/blog-posts', topic()!.blogPostId]"
                      class="flex items-center gap-3 p-3 bg-secondary-700 hover:bg-secondary-600 rounded-lg transition-colors"
                    >
                      <div class="w-10 h-10 bg-purple-600/20 rounded-lg flex items-center justify-center">
                        <svg class="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div class="flex-1">
                        <p class="text-white font-medium">Blog post</p>
                        <p class="text-secondary-400 text-sm">Vygenerovany clanek</p>
                      </div>
                      <svg class="w-5 h-5 text-secondary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                      </svg>
                    </a>
                  }
                </div>
              </div>
            }
          </div>

          <!-- Sidebar -->
          <div class="space-y-6">
            <!-- Persona -->
            @if (topic()!.persona) {
              <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
                <h3 class="text-secondary-400 text-xs uppercase mb-4">Autor</h3>
                <div class="flex items-center gap-4">
                  <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
                    @if (topic()!.persona!.avatarUrl) {
                      <img
                        [src]="topic()!.persona!.avatarUrl"
                        [alt]="topic()!.persona!.name"
                        class="w-full h-full rounded-xl object-cover"
                      />
                    } @else {
                      <span class="text-white font-bold text-lg">
                        {{ topic()!.persona!.name.charAt(0) }}
                      </span>
                    }
                  </div>
                  <div>
                    <p class="text-white font-medium">{{ topic()!.persona!.name }}</p>
                    <a
                      [routerLink]="['/app/personas', topic()!.personaId]"
                      class="text-primary-400 hover:text-primary-300 text-sm"
                    >
                      Zobrazit profil
                    </a>
                  </div>
                </div>
              </div>
            }

            <!-- Calendar Quick View -->
            <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
              <h3 class="text-secondary-400 text-xs uppercase mb-4">Mesic planovani</h3>
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 bg-primary-600/20 rounded-lg flex items-center justify-center">
                  <svg class="w-6 h-6 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <p class="text-white font-medium">{{ formatMonth(topic()!.month) }}</p>
                  <a
                    [routerLink]="['/app/content']"
                    [queryParams]="{ month: topic()!.month }"
                    class="text-primary-400 hover:text-primary-300 text-sm"
                  >
                    Zobrazit v kalendari
                  </a>
                </div>
              </div>
            </div>

            <!-- Metadata -->
            <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
              <h3 class="text-secondary-400 text-xs uppercase mb-4">Informace</h3>
              <div class="space-y-3 text-sm">
                <div class="flex justify-between">
                  <span class="text-secondary-400">Vytvoreno</span>
                  <span class="text-white">{{ formatDate(topic()!.createdAt) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-secondary-400">Aktualizovano</span>
                  <span class="text-white">{{ formatDate(topic()!.updatedAt) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-secondary-400">ID</span>
                  <span class="text-secondary-500 font-mono text-xs">{{ topic()!.id.slice(0, 8) }}...</span>
                </div>
              </div>
            </div>

            <!-- Quick Actions -->
            @if (topic()!.status !== 'pending_approval') {
              <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
                <h3 class="text-secondary-400 text-xs uppercase mb-4">Rychle akce</h3>
                <div class="space-y-2">
                  @if (topic()!.status === 'approved' && !topic()!.blogPostId) {
                    <button
                      type="button"
                      (click)="generateBlogPost()"
                      [disabled]="actionLoading()"
                      class="w-full px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      @if (actionLoading()) {
                        <svg class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                        </svg>
                      }
                      <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Vygenerovat clanek
                    </button>
                  }
                  @if (topic()!.status === 'rejected') {
                    <button
                      type="button"
                      (click)="regenerate()"
                      [disabled]="actionLoading()"
                      class="w-full px-4 py-2 bg-secondary-700 hover:bg-secondary-600 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Pregenerovat tema
                    </button>
                  }
                </div>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class TopicDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private contentService = inject(ContentService);
  private contentStore = inject(ContentStore);
  private companyStore = inject(CompanyStore);

  topic = signal<Topic | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);
  actionLoading = signal(false);

  // Related content from store
  relatedContent = computed(() => {
    const t = this.topic();
    if (!t) return [];
    return this.contentStore
      .blogPosts()
      .filter((bp) => bp.topicId === t.id)
      .slice(0, 5);
  });

  private get companyId(): string {
    return this.companyStore.currentCompanyId() || '';
  }

  ngOnInit(): void {
    this.loadTopic();
  }

  async loadTopic(): Promise<void> {
    const id = this.route.snapshot.params['id'];
    if (!id || !this.companyId) return;

    this.loading.set(true);
    this.error.set(null);
    try {
      const response = await this.contentService.getTopic(this.companyId, id).toPromise();
      if (response?.status === 'success') {
        this.topic.set(response.data);
      }
    } catch {
      this.error.set('Nepodarilo se nacist tema. Zkuste to prosim znovu.');
    } finally {
      this.loading.set(false);
    }
  }

  async approve(): Promise<void> {
    const t = this.topic();
    if (!t || !this.companyId) return;

    this.actionLoading.set(true);
    try {
      const response = await this.contentService
        .approveTopic(this.companyId, t.id)
        .toPromise();
      if (response?.status === 'success') {
        this.topic.set(response.data);
      }
    } catch {
      this.error.set('Nepodarilo se schvalit tema.');
    } finally {
      this.actionLoading.set(false);
    }
  }

  async reject(reason: string): Promise<void> {
    const t = this.topic();
    if (!t || !this.companyId) return;

    this.actionLoading.set(true);
    try {
      const response = await this.contentService
        .rejectTopic(this.companyId, t.id, reason)
        .toPromise();
      if (response?.status === 'success') {
        this.topic.set(response.data);
      }
    } catch {
      this.error.set('Nepodarilo se zamitnout tema.');
    } finally {
      this.actionLoading.set(false);
    }
  }

  async regenerate(): Promise<void> {
    const t = this.topic();
    if (!t || !this.companyId) return;

    this.actionLoading.set(true);
    try {
      const response = await this.contentService.regenerateTopic(this.companyId, t.id).toPromise();
      if (response?.status === 'success') {
        this.topic.set(response.data);
      }
    } catch {
      this.error.set('Nepodarilo se pregenerovat tema.');
    } finally {
      this.actionLoading.set(false);
    }
  }

  async generateBlogPost(): Promise<void> {
    const t = this.topic();
    if (!t || !this.companyId) return;

    this.actionLoading.set(true);
    try {
      // Navigate to content generation or trigger AI job
      this.router.navigate(['/app/content/blog-posts/new'], {
        queryParams: { topicId: t.id },
      });
    } catch {
      this.error.set('Nepodarilo se spustit generovani clanku.');
    } finally {
      this.actionLoading.set(false);
    }
  }

  formatMonth(month: string): string {
    const [year, m] = month.split('-');
    const date = new Date(parseInt(year), parseInt(m) - 1);
    return date.toLocaleDateString('cs-CZ', { month: 'long', year: 'numeric' });
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('cs-CZ', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
