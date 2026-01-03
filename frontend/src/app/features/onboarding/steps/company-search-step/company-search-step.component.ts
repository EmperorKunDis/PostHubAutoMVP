import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
  computed,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CompanyService } from '../../../../data/services/company.service';
import { CompanySearchResult } from '../../../../core/models';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { debounceTime, Subject, catchError, of, switchMap, tap, finalize } from 'rxjs';

@Component({
  selector: 'app-company-search-step',
  standalone: true,
  imports: [CommonModule, FormsModule, LoadingSpinnerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8">
      <div class="text-center">
        <h1 class="text-3xl font-bold text-white mb-2">Vyhledejte svou firmu</h1>
        <p class="text-secondary-400">
          Zadejte nazev firmy a my najdeme jeji informace automaticky.
        </p>
      </div>

      <!-- Search Input -->
      <div class="relative">
        <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <svg class="w-5 h-5 text-secondary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          type="text"
          [ngModel]="searchQuery()"
          (ngModelChange)="onSearchChange($event)"
          placeholder="Napr. Kavarna U Petra, Praha"
          class="w-full pl-12 pr-4 py-4 bg-secondary-800 border border-secondary-700 rounded-xl text-white placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-lg"
          [class.border-danger-500]="error()"
        />
        @if (loading()) {
          <div class="absolute inset-y-0 right-0 pr-4 flex items-center">
            <app-loading-spinner size="sm" [inline]="true" />
          </div>
        }
      </div>

      <!-- Error State -->
      @if (error()) {
        <div class="bg-danger-500/20 border border-danger-500/50 rounded-xl p-4">
          <div class="flex items-center gap-3">
            <svg class="w-5 h-5 text-danger-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p class="text-danger-400 text-sm">{{ error() }}</p>
            <button
              (click)="retrySearch()"
              class="ml-auto text-danger-400 hover:text-danger-300 text-sm font-medium"
            >
              Zkusit znovu
            </button>
          </div>
        </div>
      }

      <!-- Search Results -->
      @if (searchResults().length > 0) {
        <div class="bg-secondary-800 rounded-xl border border-secondary-700 overflow-hidden">
          @for (result of searchResults(); track result.placeId) {
            <button
              (click)="selectCompany(result)"
              class="w-full px-4 py-4 text-left hover:bg-secondary-700 transition-colors flex items-start gap-4 border-b border-secondary-700 last:border-b-0"
            >
              <div class="w-10 h-10 rounded-lg bg-primary-600/20 flex items-center justify-center flex-shrink-0">
                <svg class="w-5 h-5 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div class="flex-1 min-w-0">
                <h4 class="text-white font-medium">{{ result.name }}</h4>
                <p class="text-secondary-400 text-sm truncate">{{ result.address }}</p>
                @if (result.website) {
                  <p class="text-primary-400 text-sm truncate">{{ result.website }}</p>
                }
              </div>
              <svg class="w-5 h-5 text-secondary-400 flex-shrink-0 mt-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          }
        </div>
      }

      <!-- No Results Empty State -->
      @if (showEmptyState()) {
        <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6 text-center">
          <div class="w-12 h-12 bg-secondary-700 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg class="w-6 h-6 text-secondary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p class="text-secondary-300 mb-4">Firmu se nepodarilo najit.</p>
          <button
            (click)="createManually()"
            class="text-primary-400 hover:text-primary-300 font-medium"
          >
            Zadat udaje rucne
          </button>
        </div>
      }

      <!-- Manual Entry Option -->
      <div class="text-center">
        <p class="text-secondary-500 text-sm">
          Nenasli jste svou firmu?
          <button
            (click)="createManually()"
            class="text-primary-400 hover:text-primary-300 ml-1"
          >
            Zadejte udaje rucne
          </button>
        </p>
      </div>
    </div>
  `,
})
export class CompanySearchStepComponent {
  private readonly router = inject(Router);
  private readonly companyService = inject(CompanyService);
  private readonly destroyRef = inject(DestroyRef);

  readonly searchQuery = signal('');
  readonly searchResults = signal<CompanySearchResult[]>([]);
  readonly loading = signal(false);
  readonly hasSearched = signal(false);
  readonly error = signal<string | null>(null);

  readonly showEmptyState = computed(
    () =>
      this.searchQuery().length > 2 &&
      !this.loading() &&
      this.searchResults().length === 0 &&
      this.hasSearched() &&
      !this.error()
  );

  private readonly searchSubject = new Subject<string>();

  constructor() {
    this.searchSubject
      .pipe(
        debounceTime(400),
        tap(() => {
          this.loading.set(true);
          this.error.set(null);
        }),
        switchMap((query) =>
          this.companyService.searchCompanies(query).pipe(
            catchError(() => {
              this.error.set('Doslo k chybe pri vyhledavani. Zkuste to prosim znovu.');
              return of(null);
            }),
            finalize(() => {
              this.loading.set(false);
              this.hasSearched.set(true);
            })
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((response) => {
        if (response?.status === 'success') {
          this.searchResults.set(response.data);
        } else if (response === null) {
          this.searchResults.set([]);
        }
      });
  }

  onSearchChange(query: string): void {
    this.searchQuery.set(query);
    if (query.length > 2) {
      this.searchSubject.next(query);
    } else {
      this.searchResults.set([]);
      this.hasSearched.set(false);
      this.error.set(null);
    }
  }

  retrySearch(): void {
    const query = this.searchQuery();
    if (query.length > 2) {
      this.error.set(null);
      this.searchSubject.next(query);
    }
  }

  selectCompany(result: CompanySearchResult): void {
    sessionStorage.setItem('onboarding_company', JSON.stringify(result));
    this.router.navigate(['/onboarding/company-verify']);
  }

  createManually(): void {
    sessionStorage.removeItem('onboarding_company');
    this.router.navigate(['/onboarding/company-details']);
  }
}
