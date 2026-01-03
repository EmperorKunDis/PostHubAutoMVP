import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CompanyStore } from '../../../core/stores/company.store';
import { GlassCardComponent } from '../../../shared/components/glass-card/glass-card.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-companies-grid',
  standalone: true,
  imports: [CommonModule, RouterModule, GlassCardComponent, SkeletonLoaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-semibold text-white">Vaše firmy</h3>
        <a
          routerLink="/app/companies"
          class="text-sm text-blue-400 hover:text-blue-300 transition-colors"
        >
          Zobrazit vše
        </a>
      </div>

      @if (loading()) {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          @for (i of [1, 2, 3]; track i) {
            <app-glass-card variant="default" padding="md" class="h-full">
              <div class="flex items-start gap-4">
                <app-skeleton-loader variant="rectangular" [width]="48" [height]="48" />
                <div class="flex-1">
                  <app-skeleton-loader variant="text" [width]="'60%'" [height]="20" />
                  <app-skeleton-loader variant="text" [width]="'40%'" [height]="14" />
                </div>
              </div>
            </app-glass-card>
          }
        </div>
      } @else if (!hasCompanies()) {
        <!-- Empty state -->
        <app-glass-card variant="default" padding="xl">
          <div class="text-center py-8">
            <div class="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
              <svg class="w-10 h-10 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <h3 class="text-xl font-semibold text-white mb-2">Zatím nemáte žádné firmy</h3>
            <p class="text-slate-400 mb-6 max-w-md mx-auto">
              Začněte přidáním své první firmy a nechte AI vytvořit obsah na míru.
            </p>
            <a
              routerLink="/onboarding"
              class="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-500/25"
            >
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              Přidat první firmu
            </a>
          </div>
        </app-glass-card>
      } @else {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          @for (company of companies(); track company.id) {
            <a
              [routerLink]="['/app/companies', company.id]"
              class="group block h-full"
            >
              <app-glass-card variant="hover" padding="md" class="h-full flex flex-col">
                <div class="flex items-start justify-between mb-4">
                  <div class="flex items-center gap-3">
                    @if (company.logoUrl) {
                      <img
                        [src]="company.logoUrl"
                        [alt]="company.name"
                        class="w-12 h-12 rounded-xl object-cover"
                      />
                    } @else {
                      <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                        <span class="text-white font-bold text-sm">{{ getInitials(company.name) }}</span>
                      </div>
                    }
                    <div class="min-w-0">
                      <h4 class="font-semibold text-white truncate group-hover:text-blue-400 transition-colors">
                        {{ company.name }}
                      </h4>
                      @if (company.industry) {
                        <p class="text-sm text-slate-400 truncate">{{ company.industry }}</p>
                      }
                    </div>
                  </div>
                  <span
                    class="px-2 py-1 text-[10px] font-bold uppercase rounded-full flex-shrink-0"
                    [ngClass]="getStatusClasses(company.status)"
                  >
                    {{ getStatusLabel(company.status) }}
                  </span>
                </div>

                <div class="grid grid-cols-2 gap-4 pt-4 border-t border-slate-700/50 mt-auto">
                  <div>
                    <p class="text-slate-500 text-xs mb-0.5">Persony</p>
                    <p class="text-white font-semibold">{{ company.personaCount }}</p>
                  </div>
                  <div>
                    <p class="text-slate-500 text-xs mb-0.5">Ke schválení</p>
                    <p
                      class="font-semibold"
                      [ngClass]="company.pendingApprovals > 0 ? 'text-amber-400' : 'text-slate-400'"
                    >
                      {{ company.pendingApprovals }}
                    </p>
                  </div>
                </div>
              </app-glass-card>
            </a>
          }
        </div>
      }
    </div>
  `,
})
export class CompaniesGridComponent {
  private companyStore = inject(CompanyStore);

  companies = this.companyStore.companies;
  loading = this.companyStore.loading;
  hasCompanies = this.companyStore.hasCompanies;

  getInitials(name: string): string {
    return name
      .split(' ')
      .map((word) => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  getStatusClasses(status: string): string {
    const classes: Record<string, string> = {
      active: 'bg-emerald-500/20 text-emerald-400',
      draft: 'bg-slate-700 text-slate-400',
      onboarding: 'bg-blue-500/20 text-blue-400',
      paused: 'bg-amber-500/20 text-amber-400',
    };
    return classes[status] || classes['draft'];
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      active: 'Aktivní',
      draft: 'Koncept',
      onboarding: 'Nastavení',
      paused: 'Pozastaveno',
    };
    return labels[status] || status;
  }
}
