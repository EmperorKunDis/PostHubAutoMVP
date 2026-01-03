import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CompanySearchResult } from '../../../../core/models';

@Component({
  selector: 'app-company-verify-step',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8">
      <div class="text-center">
        <h1 class="text-3xl font-bold text-white mb-2">Overte svou firmu</h1>
        <p class="text-secondary-400">
          Je toto vase firma? Pokud ano, pokracujte dale.
        </p>
      </div>

      @if (selectedCompany(); as company) {
        <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
          <div class="flex items-start gap-4">
            <div class="w-16 h-16 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center flex-shrink-0">
              <span class="text-white font-bold text-xl">
                {{ companyInitials() }}
              </span>
            </div>
            <div class="flex-1">
              <h2 class="text-xl font-bold text-white mb-1">
                {{ company.name }}
              </h2>
              <p class="text-secondary-400 mb-2">
                {{ company.address }}
              </p>
              @if (company.website) {
                <a
                  [href]="company.website"
                  target="_blank"
                  rel="noopener"
                  class="text-primary-400 hover:text-primary-300 text-sm inline-flex items-center gap-1"
                >
                  {{ company.website }}
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
              }
              @if (company.phone) {
                <p class="text-secondary-400 text-sm mt-1">
                  {{ company.phone }}
                </p>
              }
            </div>
          </div>
        </div>

        <!-- Confirmation -->
        <div class="bg-secondary-800/50 rounded-xl border border-secondary-700 p-4">
          <div class="flex items-start gap-3">
            <svg class="w-5 h-5 text-primary-400 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p class="text-secondary-300 text-sm">
                V dalsim kroku AI automaticky ziska informace o vasi firme z internetu
                pro vytvoreni brand DNA a person.
              </p>
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex flex-col sm:flex-row gap-3">
          <button
            (click)="goBack()"
            class="flex-1 px-6 py-3 bg-secondary-700 hover:bg-secondary-600 text-white font-medium rounded-xl transition-colors"
          >
            Zpet na vyhledavani
          </button>
          <button
            (click)="confirmCompany()"
            class="flex-1 px-6 py-3 bg-primary-600 hover:bg-primary-500 text-white font-medium rounded-xl transition-colors"
          >
            Ano, to je moje firma
          </button>
        </div>

        <div class="text-center">
          <button
            (click)="notMyCompany()"
            class="text-secondary-400 hover:text-white text-sm"
          >
            Toto neni moje firma
          </button>
        </div>
      } @else {
        <div class="text-center py-8">
          <div class="w-16 h-16 bg-secondary-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-secondary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <p class="text-secondary-400 mb-4">Nebyla vybrana zadna firma.</p>
          <button
            (click)="goBack()"
            class="text-primary-400 hover:text-primary-300 font-medium"
          >
            Zpet na vyhledavani
          </button>
        </div>
      }
    </div>
  `,
})
export class CompanyVerifyStepComponent implements OnInit {
  private readonly router = inject(Router);

  readonly selectedCompany = signal<CompanySearchResult | null>(null);

  readonly companyInitials = computed(() => {
    const company = this.selectedCompany();
    if (!company) return '';
    return company.name
      .split(' ')
      .map((word) => word[0])
      .filter(Boolean)
      .join('')
      .toUpperCase()
      .slice(0, 2);
  });

  ngOnInit(): void {
    this.loadCompanyFromSession();
  }

  private loadCompanyFromSession(): void {
    const stored = sessionStorage.getItem('onboarding_company');
    if (stored) {
      try {
        const company: CompanySearchResult = JSON.parse(stored);
        if (company && company.name && company.placeId) {
          this.selectedCompany.set(company);
          return;
        }
      } catch {
        // Invalid JSON, redirect
      }
    }
    this.router.navigate(['/onboarding/company-search']);
  }

  goBack(): void {
    this.router.navigate(['/onboarding/company-search']);
  }

  confirmCompany(): void {
    this.router.navigate(['/onboarding/company-details']);
  }

  notMyCompany(): void {
    sessionStorage.removeItem('onboarding_company');
    this.router.navigate(['/onboarding/company-search']);
  }
}
