import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CompanyStore } from '../../../core/stores/company.store';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { PhBadgeComponent } from '../../../shared/components/ui/ph-badge/ph-badge.component';

@Component({
  selector: 'app-company-list',
  standalone: true,
  imports: [CommonModule, RouterModule, LoadingSpinnerComponent, PhBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-white">Firmy</h1>
          <p class="text-secondary-400 mt-1">
            Spravujte sve firmy a jejich nastaveni
          </p>
        </div>

        @if (companyStore.canAddCompany()) {
          <a
            routerLink="new"
            class="btn-base bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500"
          >
            <svg class="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Pridat firmu
          </a>
        }
      </div>

      @if (companyStore.loading()) {
        <app-loading-spinner message="Nacitam firmy..." />
      } @else if (!companyStore.hasCompanies()) {
        <!-- Empty State -->
        <div class="card-base p-12 text-center">
          <div class="w-16 h-16 bg-secondary-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-secondary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h3 class="text-white font-semibold text-lg mb-2">No companies yet</h3>
          <p class="text-secondary-400 mb-6">Get started by creating your first company.</p>
          <a
            routerLink="new"
            class="btn-base bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500"
          >
            <svg class="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Create first company
          </a>
        </div>
      } @else {
        <!-- Company Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (company of companyStore.companies(); track company.id) {
            <div class="card-base hover:shadow-hover overflow-hidden group h-full flex flex-col transition-all duration-200">
              <!-- Header -->
              <div class="p-6 flex-1">
                <div class="flex items-start gap-4">
                  @if (company.logoUrl) {
                    <img
                      [src]="company.logoUrl"
                      [alt]="company.name"
                      class="w-14 h-14 rounded-xl object-cover"
                    />
                  } @else {
                    <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
                      <span class="text-white font-bold text-lg">
                        {{ getInitials(company.name) }}
                      </span>
                    </div>
                  }
                  <div class="flex-1 min-w-0">
                    <h3 class="text-white font-semibold text-lg truncate">
                      {{ company.name }}
                    </h3>
                    @if (company.industry) {
                      <p class="text-secondary-400 text-sm">{{ company.industry }}</p>
                    }
                    <div class="mt-2">
                      <ph-badge [variant]="getStatusVariant(company.status)" [dot]="true">
                        {{ getStatusLabel(company.status) }}
                      </ph-badge>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Stats -->
              <div class="px-6 py-4 bg-secondary-800/50 border-t border-gray-100">
                <div class="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p class="text-2xl font-bold text-white">{{ company.personaCount }}</p>
                    <p class="text-secondary-400 text-xs">Personas</p>
                  </div>
                  <div>
                    <p
                      class="text-2xl font-bold"
                      [class.text-warning-400]="company.pendingApprovals > 0"
                      [class.text-white]="company.pendingApprovals === 0"
                    >
                      {{ company.pendingApprovals }}
                    </p>
                    <p class="text-secondary-400 text-xs">Pending</p>
                  </div>
                  <div>
                    <p class="text-2xl font-bold text-white">-</p>
                    <p class="text-secondary-400 text-xs">Posts</p>
                  </div>
                </div>
              </div>

              <!-- Actions -->
              <div class="px-6 py-4 border-t border-gray-100 flex items-center gap-2">
                <a
                  [routerLink]="[company.id]"
                  class="flex-1 btn-base bg-secondary-700 text-white hover:bg-secondary-600 text-sm text-center"
                >
                  Detail
                </a>
                <a
                  [routerLink]="[company.id, 'dna']"
                  class="flex-1 btn-base bg-primary-600 text-white hover:bg-primary-700 text-sm text-center"
                >
                  Brand DNA
                </a>
              </div>
            </div>
          }
        </div>

        <!-- Limit Info -->
        @if (!companyStore.canAddCompany()) {
          <div class="bg-warning-500/10 border border-warning-500/30 rounded-xl p-4">
            <div class="flex items-start gap-3">
              <svg class="w-5 h-5 text-warning-400 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <p class="text-warning-400 font-medium">Company limit reached</p>
                <p class="text-warning-400/80 text-sm mt-1">
                  To add more companies, upgrade your plan or purchase an add-on.
                </p>
                <a
                  routerLink="/app/settings/billing"
                  class="inline-block mt-2 text-primary-400 hover:text-primary-300 text-sm font-medium"
                >
                  View options
                </a>
              </div>
            </div>
          </div>
        }
      }
    </div>
  `,
})
export class CompanyListComponent implements OnInit {
  protected companyStore = inject(CompanyStore);

  ngOnInit(): void {
    this.companyStore.loadCompanies();
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map((word) => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  getStatusVariant(status: string): 'success' | 'warning' | 'danger' | 'primary' | 'default' {
    const variants: Record<string, 'success' | 'warning' | 'danger' | 'primary' | 'default'> = {
      active: 'success',
      draft: 'default',
      onboarding: 'primary',
      paused: 'warning',
    };
    return variants[status] || 'default';
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      active: 'Active',
      draft: 'Draft',
      onboarding: 'Setup',
      paused: 'Paused',
    };
    return labels[status] || status;
  }
}
