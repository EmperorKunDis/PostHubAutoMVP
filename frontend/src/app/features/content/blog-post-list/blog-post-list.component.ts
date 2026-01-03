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
import { ContentStatus } from '../../../core/models';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { PhSkeletonComponent } from '../../../shared/components/ui/ph-skeleton/ph-skeleton.component';
import { PhEmptyStateComponent } from '../../../shared/components/patterns/ph-empty-state/ph-empty-state.component';
import { PhAlertComponent } from '../../../shared/components/ui/ph-alert/ph-alert.component';

@Component({
  selector: 'app-blog-post-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    StatusBadgeComponent,
    PhSkeletonComponent,
    PhEmptyStateComponent,
    PhAlertComponent,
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
            <h1 class="text-2xl font-bold text-white">Blog posty</h1>
            <p class="text-secondary-400 mt-1">
              Clanky generovane z temat
            </p>
          </div>
        </div>

        <!-- Filters -->
        <div class="flex flex-wrap items-center gap-2">
          <select
            [ngModel]="statusFilter()"
            (ngModelChange)="statusFilter.set($event); applyFilters()"
            class="px-3 py-2 bg-secondary-700 border border-secondary-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Vsechny statusy</option>
            <option value="pending_approval">Ke schvaleni</option>
            <option value="approved">Schvaleno</option>
            <option value="rejected">Zamitnuto</option>
            <option value="published">Publikovano</option>
          </select>

          <!-- View Toggle -->
          <div class="flex items-center bg-secondary-800 border border-secondary-700 rounded-lg p-1">
            <button
              type="button"
              (click)="viewMode.set('grid')"
              class="p-2 rounded-lg transition-colors"
              [class.bg-secondary-700]="viewMode() === 'grid'"
              [class.text-white]="viewMode() === 'grid'"
              [class.text-secondary-400]="viewMode() !== 'grid'"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
            <button
              type="button"
              (click)="viewMode.set('list')"
              class="p-2 rounded-lg transition-colors"
              [class.bg-secondary-700]="viewMode() === 'list'"
              [class.text-white]="viewMode() === 'list'"
              [class.text-secondary-400]="viewMode() !== 'list'"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Stats Bar -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-4">
          <p class="text-secondary-400 text-sm">Celkem</p>
          <p class="text-2xl font-bold text-white mt-1">{{ contentStore.blogPosts().length }}</p>
        </div>
        <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-4">
          <p class="text-secondary-400 text-sm">Ke schvaleni</p>
          <p class="text-2xl font-bold text-warning-400 mt-1">{{ contentStore.pendingBlogPosts().length }}</p>
        </div>
        <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-4">
          <p class="text-secondary-400 text-sm">Publikovano</p>
          <p class="text-2xl font-bold text-success-400 mt-1">{{ contentStore.publishedBlogPosts().length }}</p>
        </div>
        <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-4">
          <p class="text-secondary-400 text-sm">Prumerne slova</p>
          <p class="text-2xl font-bold text-primary-400 mt-1">{{ averageWordCount() }}</p>
        </div>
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
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          @for (i of [1, 2, 3, 4]; track i) {
            <div class="bg-secondary-800 rounded-xl border border-secondary-700 overflow-hidden">
              <div class="p-6">
                <div class="flex items-center gap-2 mb-3">
                  <ph-skeleton width="80px" height="20px" />
                  <ph-skeleton width="60px" height="16px" />
                </div>
                <ph-skeleton width="90%" height="24px" />
                <div class="mt-3 space-y-2">
                  <ph-skeleton width="100%" height="14px" />
                  <ph-skeleton width="80%" height="14px" />
                </div>
              </div>
              <div class="px-6 py-4 bg-secondary-800/50 border-t border-secondary-700">
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <ph-skeleton variant="circular" width="32px" height="32px" />
                    <ph-skeleton width="80px" height="14px" />
                  </div>
                  <ph-skeleton width="60px" height="14px" />
                </div>
              </div>
            </div>
          }
        </div>
      } @else if (filteredPosts().length === 0) {
        <ph-empty-state
          variant="card"
          size="lg"
          title="Zadne blog posty"
          [description]="emptyStateMessage()"
          actionLabel="Zobrazit vsechny clanky"
          (actionClick)="clearFilters()"
        />
      } @else {
        <!-- Blog Posts Grid -->
        @if (viewMode() === 'grid') {
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            @for (post of filteredPosts(); track post.id) {
              <a
                [routerLink]="['/app/content/blog-posts', post.id]"
                class="bg-secondary-800 rounded-xl border border-secondary-700 overflow-hidden hover:border-primary-500/50 transition-colors group h-full flex flex-col"
              >
                <!-- Header -->
                <div class="p-6 flex-1">
                  <div class="flex items-center gap-2 mb-3">
                    <app-status-badge [status]="post.status" />
                    @if (post.editedByMarketer) {
                      <span class="px-2 py-0.5 bg-secondary-700 text-secondary-400 text-xs rounded-full">
                        Editovano
                      </span>
                    }
                  </div>

                  <h3 class="text-white font-semibold text-lg mb-2 group-hover:text-primary-400 transition-colors line-clamp-2">
                    {{ post.title }}
                  </h3>

                  <p class="text-secondary-400 text-sm line-clamp-3">
                    {{ post.excerpt }}
                  </p>

                  <!-- SEO Preview -->
                  @if (post.seoTitle || post.seoDescription) {
                    <div class="mt-4 p-3 bg-secondary-700/50 rounded-lg border border-secondary-600">
                      <p class="text-xs text-secondary-500 uppercase mb-1">SEO Preview</p>
                      @if (post.seoTitle) {
                        <p class="text-primary-400 text-sm font-medium line-clamp-1">{{ post.seoTitle }}</p>
                      }
                      @if (post.seoDescription) {
                        <p class="text-secondary-400 text-xs line-clamp-2 mt-1">{{ post.seoDescription }}</p>
                      }
                    </div>
                  }
                </div>

                <!-- Footer -->
                <div class="px-6 py-4 bg-secondary-800/50 border-t border-secondary-700 flex items-center justify-between mt-auto">
                  <div class="flex items-center gap-3">
                    @if (post.persona) {
                      <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
                        @if (post.persona.avatarUrl) {
                          <img
                            [src]="post.persona.avatarUrl"
                            [alt]="post.persona.name"
                            class="w-full h-full rounded-lg object-cover"
                          />
                        } @else {
                          <span class="text-white text-xs font-bold">
                            {{ post.persona.name.charAt(0) }}
                          </span>
                        }
                      </div>
                      <span class="text-secondary-400 text-sm">{{ post.persona.name }}</span>
                    }
                  </div>

                  <div class="flex items-center gap-4 text-secondary-400 text-sm">
                    <span class="flex items-center gap-1">
                      <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      {{ post.wordCount }} slov
                    </span>
                    <span class="flex items-center gap-1">
                      <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {{ post.readingTime }} min
                    </span>
                  </div>
                </div>
              </a>
            }
          </div>
        } @else {
          <!-- List View -->
          <div class="bg-secondary-800 rounded-xl border border-secondary-700 overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead>
                  <tr class="border-b border-secondary-700">
                    <th class="text-left px-6 py-4 text-secondary-400 text-xs uppercase font-medium">Nazev</th>
                    <th class="text-left px-6 py-4 text-secondary-400 text-xs uppercase font-medium">Autor</th>
                    <th class="text-left px-6 py-4 text-secondary-400 text-xs uppercase font-medium">Status</th>
                    <th class="text-left px-6 py-4 text-secondary-400 text-xs uppercase font-medium">Slova</th>
                    <th class="text-left px-6 py-4 text-secondary-400 text-xs uppercase font-medium">SEO</th>
                    <th class="text-left px-6 py-4 text-secondary-400 text-xs uppercase font-medium">Akce</th>
                  </tr>
                </thead>
                <tbody>
                  @for (post of filteredPosts(); track post.id) {
                    <tr class="border-b border-secondary-700/50 hover:bg-secondary-700/30 transition-colors">
                      <td class="px-6 py-4">
                        <a
                          [routerLink]="['/app/content/blog-posts', post.id]"
                          class="text-white hover:text-primary-400 font-medium line-clamp-1"
                        >
                          {{ post.title }}
                        </a>
                        <p class="text-secondary-500 text-xs mt-1 line-clamp-1">{{ post.excerpt }}</p>
                      </td>
                      <td class="px-6 py-4">
                        @if (post.persona) {
                          <div class="flex items-center gap-2">
                            <div class="w-6 h-6 rounded bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
                              <span class="text-white text-xs font-bold">{{ post.persona.name.charAt(0) }}</span>
                            </div>
                            <span class="text-secondary-400 text-sm">{{ post.persona.name }}</span>
                          </div>
                        }
                      </td>
                      <td class="px-6 py-4">
                        <app-status-badge [status]="post.status" />
                      </td>
                      <td class="px-6 py-4 text-secondary-400 text-sm">
                        {{ post.wordCount }}
                      </td>
                      <td class="px-6 py-4">
                        @if (post.seoTitle && post.seoDescription) {
                          <span class="px-2 py-1 bg-success-600/20 text-success-400 text-xs rounded-full">OK</span>
                        } @else if (post.seoTitle || post.seoDescription) {
                          <span class="px-2 py-1 bg-warning-600/20 text-warning-400 text-xs rounded-full">Castecne</span>
                        } @else {
                          <span class="px-2 py-1 bg-secondary-700 text-secondary-400 text-xs rounded-full">Chybi</span>
                        }
                      </td>
                      <td class="px-6 py-4">
                        <a
                          [routerLink]="['/app/content/blog-posts', post.id]"
                          class="text-primary-400 hover:text-primary-300 text-sm"
                        >
                          Zobrazit
                        </a>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }
      }
    </div>
  `,
})
export class BlogPostListComponent implements OnInit {
  contentStore = inject(ContentStore);
  companyStore = inject(CompanyStore);

  statusFilter = signal<ContentStatus | ''>('');
  viewMode = signal<'grid' | 'list'>('grid');

  constructor() {
    effect(() => {
      const company = this.companyStore.currentCompany();
      if (company) {
        this.contentStore.loadBlogPosts(company.id);
      }
    });
  }

  ngOnInit(): void {
    const company = this.companyStore.currentCompany();
    if (company) {
      this.contentStore.loadBlogPosts(company.id);
    }
  }

  filteredPosts = computed(() => {
    let posts = this.contentStore.blogPosts();
    const status = this.statusFilter();

    if (status) {
      posts = posts.filter((p) => p.status === status);
    }

    return posts;
  });

  averageWordCount = computed(() => {
    const posts = this.contentStore.blogPosts();
    if (posts.length === 0) return 0;
    const total = posts.reduce((sum, p) => sum + p.wordCount, 0);
    return Math.round(total / posts.length);
  });

  emptyStateMessage = computed(() => {
    if (this.statusFilter()) {
      return 'Pro zvoleny status nebyly nalezeny zadne clanky. Zkuste zmenit kriteria vyhledavani.';
    }
    return 'Pro tuto firmu zatim nebyly vygenerovany zadne clanky.';
  });

  applyFilters(): void {
    this.contentStore.setFilters({
      status: (this.statusFilter() as ContentStatus) || undefined,
    });
  }

  clearFilters(): void {
    this.statusFilter.set('');
    this.contentStore.setFilters({});
  }

  retry(): void {
    const company = this.companyStore.currentCompany();
    if (company) {
      this.contentStore.clearError();
      this.contentStore.loadBlogPosts(company.id);
    }
  }
}
