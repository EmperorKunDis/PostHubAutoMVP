import { ChangeDetectionStrategy, Component, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CompanyStore } from '../../../core/stores/company.store';
import { ContentStore } from '../../../core/stores/content.store';
import { GlassCardComponent } from '../../../shared/components/glass-card/glass-card.component';
import { AvatarComponent } from '../../../shared/components/avatar/avatar.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-pending-approvals',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    GlassCardComponent,
    AvatarComponent,
    SkeletonLoaderComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-glass-card variant="default" [noPadding]="true">
      <!-- Header -->
      <div class="px-5 py-4 border-b border-slate-700/50 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
            <svg class="w-5 h-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h3 class="font-semibold text-white">Čeká na schválení</h3>
            <p class="text-sm text-slate-400">{{ pendingCount() }} položek ke kontrole</p>
          </div>
        </div>
        @if (pendingCount() > 0) {
          <a
            routerLink="/app/content"
            [queryParams]="{ status: 'pending_approval' }"
            class="text-sm text-blue-400 hover:text-blue-300 transition-colors"
          >
            Zobrazit vše
          </a>
        }
      </div>

      <!-- Content -->
      <div class="divide-y divide-slate-700/30">
        @if (loading()) {
          @for (i of [1, 2, 3]; track i) {
            <div class="p-4 flex items-center gap-4">
              <app-skeleton-loader variant="circular" [width]="40" [height]="40" />
              <div class="flex-1">
                <app-skeleton-loader variant="text" [width]="'60%'" [height]="16" />
                <app-skeleton-loader variant="text" [width]="'40%'" [height]="12" />
              </div>
            </div>
          }
        } @else if (pendingItems().length === 0) {
          <div class="p-8 text-center">
            <div class="w-16 h-16 mx-auto mb-4 rounded-2xl bg-slate-800/50 flex items-center justify-center">
              <svg class="w-8 h-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p class="text-slate-400 text-sm">Všechno je schváleno!</p>
            <p class="text-slate-500 text-xs mt-1">Žádný obsah nečeká na vaše schválení.</p>
          </div>
        } @else {
          @for (item of pendingItems().slice(0, 5); track item.id) {
            <div class="p-4 hover:bg-slate-800/30 transition-colors">
              <div class="flex items-start gap-4">
                <app-avatar [name]="item.personaName" size="md" />
                <div class="flex-1 min-w-0">
                  <div class="flex items-start justify-between gap-2 mb-1">
                    <h4 class="text-sm font-medium text-white truncate">{{ item.title }}</h4>
                    <span
                      class="px-2 py-0.5 text-[10px] font-bold uppercase rounded-full flex-shrink-0"
                      [ngClass]="getTypeBadgeClass(item.type)"
                    >
                      {{ getTypeLabel(item.type) }}
                    </span>
                  </div>
                  <p class="text-xs text-slate-400 mb-3">
                    {{ item.personaName }} • {{ item.companyName }}
                  </p>
                  <div class="flex gap-2">
                    <button
                      (click)="approveItem(item)"
                      class="px-3 py-1.5 text-xs bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 font-medium rounded-lg transition-colors flex items-center gap-1"
                    >
                      <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                      </svg>
                      Schválit
                    </button>
                    <button
                      (click)="rejectItem(item)"
                      class="px-3 py-1.5 text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 font-medium rounded-lg transition-colors flex items-center gap-1"
                    >
                      <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      Zamítnout
                    </button>
                  </div>
                </div>
              </div>
            </div>
          }
        }
      </div>
    </app-glass-card>
  `,
})
export class PendingApprovalsComponent implements OnInit {
  private companyStore = inject(CompanyStore);
  private contentStore = inject(ContentStore);

  loading = this.contentStore.loading;

  pendingCount = computed(() => {
    const topics = this.contentStore.pendingTopics().length;
    const blogs = this.contentStore.pendingBlogPosts().length;
    const social = this.contentStore.pendingSocialPosts().length;
    return topics + blogs + social;
  });

  pendingItems = computed(() => {
    const items: Array<{
      id: string;
      title: string;
      type: 'topic' | 'blog' | 'social';
      personaName: string;
      companyName: string;
      companyId: string;
      createdAt: string;
    }> = [];

    const currentCompany = this.companyStore.currentCompany();
    if (!currentCompany) return items;

    // Add pending topics
    this.contentStore.pendingTopics().forEach((topic) => {
      items.push({
        id: topic.id,
        title: topic.title,
        type: 'topic',
        personaName: topic.persona?.name || 'Neznámý',
        companyName: currentCompany.name,
        companyId: currentCompany.id,
        createdAt: topic.createdAt,
      });
    });

    // Add pending blog posts
    this.contentStore.pendingBlogPosts().forEach((post) => {
      items.push({
        id: post.id,
        title: post.title,
        type: 'blog',
        personaName: post.persona?.name || 'Neznámý',
        companyName: currentCompany.name,
        companyId: currentCompany.id,
        createdAt: post.createdAt,
      });
    });

    // Add pending social posts
    this.contentStore.pendingSocialPosts().forEach((post) => {
      items.push({
        id: post.id,
        title: post.content.substring(0, 50) + (post.content.length > 50 ? '...' : ''),
        type: 'social',
        personaName: post.persona?.name || 'Neznámý',
        companyName: currentCompany.name,
        companyId: currentCompany.id,
        createdAt: post.createdAt,
      });
    });

    // Sort by creation date (newest first)
    return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  });

  ngOnInit(): void {
    const currentCompanyId = this.companyStore.currentCompanyId();
    if (currentCompanyId) {
      this.contentStore.loadTopics(currentCompanyId);
      this.contentStore.loadBlogPosts(currentCompanyId);
      this.contentStore.loadSocialPosts(currentCompanyId);
    }
  }

  getTypeBadgeClass(type: 'topic' | 'blog' | 'social'): string {
    const classes: Record<string, string> = {
      topic: 'bg-blue-500/20 text-blue-400',
      blog: 'bg-purple-500/20 text-purple-400',
      social: 'bg-cyan-500/20 text-cyan-400',
    };
    return classes[type];
  }

  getTypeLabel(type: 'topic' | 'blog' | 'social'): string {
    const labels: Record<string, string> = {
      topic: 'Téma',
      blog: 'Blog',
      social: 'Social',
    };
    return labels[type];
  }

  approveItem(item: { id: string; type: 'topic' | 'blog' | 'social'; companyId: string }): void {
    switch (item.type) {
      case 'topic':
        this.contentStore.approveTopic(item.companyId, item.id);
        break;
      case 'blog':
        this.contentStore.approveBlogPost(item.companyId, item.id);
        break;
      case 'social':
        this.contentStore.approveSocialPost(item.companyId, item.id);
        break;
    }
  }

  rejectItem(item: { id: string; type: 'topic' | 'blog' | 'social'; companyId: string }): void {
    // TODO: Add rejection modal/reason handling
    const reason = 'Zamítnuto z dashboardu';
    switch (item.type) {
      case 'topic':
        this.contentStore.rejectTopic(item.companyId, item.id, reason);
        break;
      case 'blog':
        this.contentStore.rejectBlogPost(item.companyId, item.id, reason);
        break;
      case 'social':
        this.contentStore.rejectSocialPost(item.companyId, item.id, reason);
        break;
    }
  }
}
