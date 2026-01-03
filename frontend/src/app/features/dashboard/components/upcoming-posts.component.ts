import { ChangeDetectionStrategy, Component, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CompanyStore } from '../../../core/stores/company.store';
import { ContentStore } from '../../../core/stores/content.store';
import { GlassCardComponent } from '../../../shared/components/glass-card/glass-card.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-upcoming-posts',
  standalone: true,
  imports: [CommonModule, RouterModule, GlassCardComponent, SkeletonLoaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-glass-card variant="default" [noPadding]="true">
      <!-- Header -->
      <div class="px-5 py-4 border-b border-slate-700/50 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center">
            <svg class="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <h3 class="font-semibold text-white">Nadcházející příspěvky</h3>
            <p class="text-sm text-slate-400">Naplánovaný obsah k publikaci</p>
          </div>
        </div>
        <a
          routerLink="/app/content"
          class="text-sm text-blue-400 hover:text-blue-300 transition-colors"
        >
          Kalendář
        </a>
      </div>

      <!-- Content -->
      <div class="divide-y divide-slate-700/30">
        @if (loading()) {
          @for (i of [1, 2, 3, 4, 5]; track i) {
            <div class="p-4 flex items-center gap-4">
              <app-skeleton-loader variant="rectangular" [width]="48" [height]="48" />
              <div class="flex-1">
                <app-skeleton-loader variant="text" [width]="'70%'" [height]="16" />
                <app-skeleton-loader variant="text" [width]="'50%'" [height]="12" />
              </div>
            </div>
          }
        } @else if (upcomingPosts().length === 0) {
          <div class="p-8 text-center">
            <div class="w-16 h-16 mx-auto mb-4 rounded-2xl bg-slate-800/50 flex items-center justify-center">
              <svg class="w-8 h-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p class="text-slate-400 text-sm">Žádné naplánované příspěvky</p>
            <p class="text-slate-500 text-xs mt-1">Naplánujte obsah k automatické publikaci.</p>
          </div>
        } @else {
          @for (post of upcomingPosts().slice(0, 7); track post.id) {
            <a
              [routerLink]="['/app/content', 'social-posts', post.id]"
              class="flex items-center gap-4 p-4 hover:bg-slate-800/30 transition-colors"
            >
              <!-- Date -->
              <div class="w-12 h-12 rounded-xl bg-slate-800/80 flex flex-col items-center justify-center flex-shrink-0 border border-slate-700/50">
                <span class="text-[10px] uppercase text-slate-400 font-medium">{{ post.month }}</span>
                <span class="text-lg font-bold text-white leading-tight">{{ post.day }}</span>
              </div>

              <!-- Content -->
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 mb-1">
                  <span
                    class="w-5 h-5 rounded flex items-center justify-center"
                    [ngClass]="getPlatformBgClass(post.platform)"
                  >
                    @switch (post.platform) {
                      @case ('linkedin') {
                        <svg class="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                        </svg>
                      }
                      @case ('twitter') {
                        <svg class="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                        </svg>
                      }
                      @case ('facebook') {
                        <svg class="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                        </svg>
                      }
                      @case ('instagram') {
                        <svg class="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z"/>
                        </svg>
                      }
                    }
                  </span>
                  <p class="text-sm font-medium text-white truncate">{{ post.content }}</p>
                </div>
                <p class="text-xs text-slate-400">
                  {{ post.time }} • {{ post.personaName }}
                </p>
              </div>

              <!-- Arrow -->
              <svg class="w-4 h-4 text-slate-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </a>
          }
        }
      </div>
    </app-glass-card>
  `,
})
export class UpcomingPostsComponent implements OnInit {
  private companyStore = inject(CompanyStore);
  private contentStore = inject(ContentStore);

  loading = this.contentStore.loading;

  upcomingPosts = computed(() => {
    const posts = this.contentStore.scheduledSocialPosts();
    const now = new Date();

    return posts
      .filter((post) => post.scheduledAt && new Date(post.scheduledAt) > now)
      .map((post) => {
        const date = new Date(post.scheduledAt!);
        return {
          id: post.id,
          content: post.content.substring(0, 60) + (post.content.length > 60 ? '...' : ''),
          platform: post.platform,
          personaName: post.persona?.name || 'Neznámý',
          month: date.toLocaleDateString('cs-CZ', { month: 'short' }).toUpperCase(),
          day: date.getDate().toString(),
          time: date.toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' }),
          scheduledAt: post.scheduledAt,
        };
      })
      .sort((a, b) => new Date(a.scheduledAt!).getTime() - new Date(b.scheduledAt!).getTime());
  });

  ngOnInit(): void {
    const currentCompanyId = this.companyStore.currentCompanyId();
    if (currentCompanyId) {
      this.contentStore.loadSocialPosts(currentCompanyId);
    }
  }

  getPlatformBgClass(platform: string): string {
    const classes: Record<string, string> = {
      linkedin: 'bg-[#0A66C2]',
      twitter: 'bg-black',
      facebook: 'bg-[#1877F2]',
      instagram: 'bg-gradient-to-br from-[#833AB4] via-[#FD1D1D] to-[#F77737]',
    };
    return classes[platform] || 'bg-slate-700';
  }
}
