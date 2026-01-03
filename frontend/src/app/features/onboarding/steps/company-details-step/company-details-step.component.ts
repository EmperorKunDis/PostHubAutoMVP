import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CompanyService } from '../../../../data/services/company.service';
import { CompanyStore } from '../../../../core/stores/company.store';
import { CompanySearchResult, CompanyDNA } from '../../../../core/models';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { catchError, of, finalize } from 'rxjs';

interface CompanyFormData {
  name: string;
  industry: string;
  website: string;
  description: string;
}

interface FormErrors {
  name?: string;
  website?: string;
}

@Component({
  selector: 'app-company-details-step',
  standalone: true,
  imports: [CommonModule, FormsModule, LoadingSpinnerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8">
      <div class="text-center">
        <h1 class="text-3xl font-bold text-white mb-2">Detaily firmy</h1>
        <p class="text-secondary-400">
          @if (scraping()) {
            AI analyzuje vasi firmu...
          } @else {
            Zkontrolujte a doplnte informace o vasi firme.
          }
        </p>
      </div>

      @if (scraping()) {
        <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-12">
          <div class="flex flex-col items-center">
            <div class="relative">
              <div class="w-20 h-20 rounded-full bg-primary-600/20 flex items-center justify-center">
                <svg class="w-10 h-10 text-primary-400 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <app-loading-spinner size="lg" class="absolute inset-0" />
            </div>
            <h3 class="text-white font-semibold mt-6 mb-2">Analyzuji firmu</h3>
            <p class="text-secondary-400 text-center max-w-sm">
              AI prohledava internet a vytvari profil vasi firmy.
              Tento proces muze trvat az minutu.
            </p>
          </div>
        </div>
      } @else {
        <form (ngSubmit)="saveAndContinue()" class="space-y-6">
          <!-- Company Name -->
          <div>
            <label for="onboardingCompanyName" class="block text-sm font-medium text-secondary-300 mb-2">
              Nazev firmy *
            </label>
            <input
              type="text"
              [ngModel]="formData().name"
              (ngModelChange)="updateField('name', $event)"
              name="name"
              id="onboardingCompanyName"
              class="w-full px-4 py-3 bg-secondary-800 border rounded-xl text-white placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              [class.border-danger-500]="formErrors().name"
              [class.border-secondary-700]="!formErrors().name"
              placeholder="Nazev vasi firmy"
            />
            @if (formErrors().name) {
              <p class="mt-1 text-sm text-danger-400">{{ formErrors().name }}</p>
            }
          </div>

          <!-- Industry -->
          <div>
            <label for="onboardingIndustry" class="block text-sm font-medium text-secondary-300 mb-2">
              Odvetvi
            </label>
            <input
              type="text"
              [ngModel]="formData().industry"
              (ngModelChange)="updateField('industry', $event)"
              name="industry"
              id="onboardingIndustry"
              class="w-full px-4 py-3 bg-secondary-800 border border-secondary-700 rounded-xl text-white placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Napr. Kavarna, E-commerce, IT sluzby"
            />
          </div>

          <!-- Website -->
          <div>
            <label for="onboardingWebsite" class="block text-sm font-medium text-secondary-300 mb-2">
              Webove stranky
            </label>
            <input
              type="url"
              [ngModel]="formData().website"
              (ngModelChange)="updateField('website', $event)"
              name="website"
              id="onboardingWebsite"
              class="w-full px-4 py-3 bg-secondary-800 border rounded-xl text-white placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              [class.border-danger-500]="formErrors().website"
              [class.border-secondary-700]="!formErrors().website"
              placeholder="https://www.vasefirma.cz"
            />
            @if (formErrors().website) {
              <p class="mt-1 text-sm text-danger-400">{{ formErrors().website }}</p>
            }
          </div>

          <!-- Description -->
          <div>
            <label for="onboardingDescription" class="block text-sm font-medium text-secondary-300 mb-2">
              Popis firmy
            </label>
            <textarea
              [ngModel]="formData().description"
              (ngModelChange)="updateField('description', $event)"
              name="description"
              id="onboardingDescription"
              rows="4"
              class="w-full px-4 py-3 bg-secondary-800 border border-secondary-700 rounded-xl text-white placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
              placeholder="Strucne popiste, cim se vase firma zabyva a co je jeji hlavni cinnosti..."
            ></textarea>
          </div>

          <!-- AI Scraped Data Preview -->
          @if (scrapedDna(); as dna) {
            <div class="bg-secondary-800/50 rounded-xl border border-secondary-700 p-4">
              <div class="flex items-center gap-2 mb-3">
                <svg class="w-5 h-5 text-success-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span class="text-success-400 font-medium text-sm">AI ziskala dalsi informace</span>
              </div>
              @if (dna.mission) {
                <div class="mb-3">
                  <p class="text-secondary-400 text-xs uppercase mb-1">Mise</p>
                  <p class="text-secondary-300 text-sm">{{ dna.mission }}</p>
                </div>
              }
              @if (dna.targetAudience) {
                <div class="mb-3">
                  <p class="text-secondary-400 text-xs uppercase mb-1">Cilova skupina</p>
                  <p class="text-secondary-300 text-sm">{{ dna.targetAudience }}</p>
                </div>
              }
              @if (dna.values && dna.values.length > 0) {
                <div>
                  <p class="text-secondary-400 text-xs uppercase mb-1">Hodnoty</p>
                  <div class="flex flex-wrap gap-2">
                    @for (value of dna.values; track value) {
                      <span class="px-2 py-1 bg-secondary-700 text-secondary-300 text-xs rounded-full">
                        {{ value }}
                      </span>
                    }
                  </div>
                </div>
              }
            </div>
          }

          <!-- Error -->
          @if (error()) {
            <div class="bg-danger-500/20 border border-danger-500/50 rounded-xl p-4">
              <div class="flex items-center gap-3">
                <svg class="w-5 h-5 text-danger-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p class="text-danger-400 text-sm">{{ error() }}</p>
              </div>
            </div>
          }

          <!-- Actions -->
          <div class="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              type="button"
              (click)="goBack()"
              class="flex-1 px-6 py-3 bg-secondary-700 hover:bg-secondary-600 text-white font-medium rounded-xl transition-colors"
            >
              Zpet
            </button>
            <button
              type="submit"
              [disabled]="saving() || !isFormValid()"
              class="flex-1 px-6 py-3 bg-primary-600 hover:bg-primary-500 text-white font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              @if (saving()) {
                <app-loading-spinner size="sm" [inline]="true" />
              }
              Pokracovat
            </button>
          </div>
        </form>
      }
    </div>
  `,
})
export class CompanyDetailsStepComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly companyService = inject(CompanyService);
  private readonly companyStore = inject(CompanyStore);
  private readonly destroyRef = inject(DestroyRef);

  readonly formData = signal<CompanyFormData>({
    name: '',
    industry: '',
    website: '',
    description: '',
  });

  readonly formErrors = signal<FormErrors>({});
  readonly scraping = signal(false);
  readonly saving = signal(false);
  readonly scrapedDna = signal<Partial<CompanyDNA> | null>(null);
  readonly error = signal<string | null>(null);

  private readonly hasStoredCompany = signal(false);

  ngOnInit(): void {
    this.loadCompanyFromSession();
  }

  private loadCompanyFromSession(): void {
    const stored = sessionStorage.getItem('onboarding_company');
    if (stored) {
      try {
        const company: CompanySearchResult = JSON.parse(stored);
        this.formData.set({
          name: company.name || '',
          industry: '',
          website: company.website || '',
          description: '',
        });
        this.hasStoredCompany.set(true);
        this.scrapeCompanyData(company.name, company.website);
      } catch {
        // Manual entry mode
      }
    }
  }

  private scrapeCompanyData(name: string, website?: string): void {
    this.scraping.set(true);
    this.companyService
      .scrapeCompanyData(name, website)
      .pipe(
        catchError(() => of(null)),
        finalize(() => this.scraping.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((response) => {
        if (response?.status === 'success' && response.data) {
          this.scrapedDna.set(response.data);
          if (response.data.mission && !this.formData().description) {
            this.formData.update((data) => ({
              ...data,
              description: response.data.mission || '',
            }));
          }
        }
      });
  }

  updateField(field: keyof CompanyFormData, value: string): void {
    this.formData.update((data) => ({ ...data, [field]: value }));
    // Clear error for this field when user types
    if (field in this.formErrors()) {
      this.formErrors.update((errors) => {
        const newErrors = { ...errors };
        delete newErrors[field as keyof FormErrors];
        return newErrors;
      });
    }
  }

  isFormValid(): boolean {
    return this.formData().name.trim().length > 0;
  }

  private validateForm(): boolean {
    const errors: FormErrors = {};
    const data = this.formData();

    if (!data.name.trim()) {
      errors.name = 'Nazev firmy je povinny';
    } else if (data.name.trim().length < 2) {
      errors.name = 'Nazev firmy musi mit alespon 2 znaky';
    }

    if (data.website && !this.isValidUrl(data.website)) {
      errors.website = 'Zadejte platnou URL adresu';
    }

    this.formErrors.set(errors);
    return Object.keys(errors).length === 0;
  }

  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  goBack(): void {
    if (this.hasStoredCompany()) {
      this.router.navigate(['/onboarding/company-verify']);
    } else {
      this.router.navigate(['/onboarding/company-search']);
    }
  }

  async saveAndContinue(): Promise<void> {
    if (!this.validateForm()) return;

    this.saving.set(true);
    this.error.set(null);

    const data = this.formData();

    try {
      const company = await this.companyStore.createCompany({
        name: data.name.trim(),
        industry: data.industry.trim() || undefined,
        website: data.website.trim() || undefined,
        description: data.description.trim() || undefined,
      });

      // Store company ID for next steps
      sessionStorage.setItem('onboarding_company_id', company.id);

      // If we have scraped DNA, save it
      const dna = this.scrapedDna();
      if (dna) {
        try {
          await this.companyService.updateCompanyDNA(company.id, dna).toPromise();
        } catch {
          // Non-critical error, continue anyway
          console.warn('Failed to save company DNA');
        }
      }

      this.router.navigate(['/onboarding/personas-generate']);
    } catch {
      this.error.set('Nepodarilo se vytvorit firmu. Zkuste to prosim znovu.');
    } finally {
      this.saving.set(false);
    }
  }
}
