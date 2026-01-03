import { ChangeDetectionStrategy, Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { CompanyStore } from '../../../core/stores/company.store';
import { CompanyService } from '../../../data/services/company.service';
import { Company, CompanyStatus } from '../../../core/models';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { PhBadgeComponent } from '../../../shared/components/ui/ph-badge/ph-badge.component';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-company-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, LoadingSpinnerComponent, PhBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center gap-4">
        <a
          routerLink="/app/companies"
          class="p-2 text-secondary-400 hover:text-white hover:bg-secondary-700 rounded-lg transition-colors"
        >
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </a>
        <div>
          <h1 class="text-2xl font-bold text-white">
            {{ isCreateMode() ? 'New Company' : company()?.name || 'Company Detail' }}
          </h1>
          <p class="text-secondary-400 mt-1">
            {{ isCreateMode() ? 'Create a new company' : 'Edit company settings' }}
          </p>
        </div>
      </div>

      @if (loading()) {
        <app-loading-spinner message="Loading..." />
      } @else {
        <form (ngSubmit)="save()" class="space-y-6">
          <!-- Basic Info Card -->
          <div class="card-base p-6">
            <h2 class="text-lg font-semibold text-white mb-4">Basic Information</h2>
            <div class="space-y-4">
              <div>
                <label for="companyName" class="block text-sm font-medium text-secondary-300 mb-2">
                  Company Name *
                </label>
                <input
                  type="text"
                  [(ngModel)]="formData.name"
                  name="name"
                  id="companyName"
                  required
                  class="input-base"
                  placeholder="Your company name"
                />
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label for="companyIndustry" class="block text-sm font-medium text-secondary-300 mb-2">
                    Industry
                  </label>
                  <input
                    type="text"
                    [(ngModel)]="formData.industry"
                    name="industry"
                    id="companyIndustry"
                    class="input-base"
                    placeholder="e.g. Cafe, E-commerce"
                  />
                </div>
                <div>
                  <label for="companyWebsite" class="block text-sm font-medium text-secondary-300 mb-2">
                    Website
                  </label>
                  <input
                    type="url"
                    [(ngModel)]="formData.website"
                    name="website"
                    id="companyWebsite"
                    class="input-base"
                    placeholder="https://www.yourcompany.com"
                  />
                </div>
              </div>

              <div>
                <label for="companyDescription" class="block text-sm font-medium text-secondary-300 mb-2">
                  Description
                </label>
                <textarea
                  [(ngModel)]="formData.description"
                  name="description"
                  id="companyDescription"
                  rows="4"
                  class="input-base resize-none"
                  placeholder="Brief description of the company..."
                ></textarea>
              </div>
            </div>
          </div>

          <!-- Status Card (only for edit) -->
          @if (!isCreateMode() && company()) {
            <div class="card-base p-6">
              <h2 class="text-lg font-semibold text-white mb-4">Status</h2>
              <div class="flex items-center gap-4 flex-wrap">
                @for (status of statuses; track status.value) {
                  <button
                    type="button"
                    (click)="formData.status = status.value"
                    class="flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors hover:bg-secondary-700"
                    [class.bg-primary-600]="formData.status === status.value"
                    [class.border-primary-500]="formData.status === status.value"
                    [class.text-primary-400]="formData.status === status.value"
                    [class.border-secondary-600]="formData.status !== status.value"
                    [class.text-secondary-300]="formData.status !== status.value"
                  >
                    <span
                      class="w-2 h-2 rounded-full"
                      [class]="status.color"
                    ></span>
                    {{ status.label }}
                  </button>
                }
              </div>
            </div>

            <!-- Quick Links -->
            <div class="card-base p-6">
              <h2 class="text-lg font-semibold text-white mb-4">Quick Actions</h2>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <a
                  [routerLink]="['/app/companies', company()?.id, 'dna']"
                  class="flex items-center gap-3 p-4 bg-secondary-700 hover:bg-secondary-600 rounded-lg transition-colors"
                >
                  <div class="w-10 h-10 bg-primary-600/20 rounded-lg flex items-center justify-center">
                    <svg class="w-5 h-5 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                    </svg>
                  </div>
                  <div>
                    <p class="text-white font-medium">Brand DNA</p>
                    <p class="text-secondary-400 text-sm">Edit identity</p>
                  </div>
                </a>

                <a
                  routerLink="/app/personas"
                  class="flex items-center gap-3 p-4 bg-secondary-700 hover:bg-secondary-600 rounded-lg transition-colors"
                >
                  <div class="w-10 h-10 bg-purple-600/20 rounded-lg flex items-center justify-center">
                    <svg class="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <div>
                    <p class="text-white font-medium">Personas</p>
                    <p class="text-secondary-400 text-sm">{{ company()?.personaCount }} active</p>
                  </div>
                </a>

                <a
                  routerLink="/app/content"
                  class="flex items-center gap-3 p-4 bg-secondary-700 hover:bg-secondary-600 rounded-lg transition-colors"
                >
                  <div class="w-10 h-10 bg-success-600/20 rounded-lg flex items-center justify-center">
                    <svg class="w-5 h-5 text-success-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <p class="text-white font-medium">Content</p>
                    <p class="text-secondary-400 text-sm">{{ company()?.pendingApprovals }} pending</p>
                  </div>
                </a>
              </div>
            </div>
          }

          <!-- Error -->
          @if (error()) {
            <div class="bg-danger-500/20 border border-danger-500/50 rounded-xl p-4">
              <p class="text-danger-400 text-sm">{{ error() }}</p>
            </div>
          }

          <!-- Actions -->
          <div class="flex items-center gap-4">
            <button
              type="button"
              (click)="cancel()"
              class="btn-base bg-secondary-700 text-white hover:bg-secondary-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              [disabled]="saving() || !formData.name"
              class="btn-base bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              @if (saving()) {
                <app-loading-spinner size="sm" [inline]="true" />
              }
              {{ isCreateMode() ? 'Create' : 'Save Changes' }}
            </button>

            @if (!isCreateMode()) {
              <button
                type="button"
                (click)="deleteCompany()"
                class="ml-auto btn-base bg-danger-600/20 text-danger-400 hover:bg-danger-600/30"
              >
                Delete Company
              </button>
            }
          </div>
        </form>
      }
    </div>
  `,
})
export class CompanyDetailComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private companyStore = inject(CompanyStore);
  private companyService = inject(CompanyService);

  company = signal<Company | null>(null);
  loading = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);

  isCreateMode = computed(() => {
    return this.route.snapshot.data['mode'] === 'create' || !this.route.snapshot.params['id'];
  });

  formData = {
    name: '',
    industry: '',
    website: '',
    description: '',
    status: 'active' as CompanyStatus,
  };

  statuses = [
    { value: 'active' as CompanyStatus, label: 'Active', color: 'bg-success-400' },
    { value: 'paused' as CompanyStatus, label: 'Paused', color: 'bg-warning-400' },
    { value: 'draft' as CompanyStatus, label: 'Draft', color: 'bg-secondary-400' },
  ];

  ngOnInit(): void {
    if (!this.isCreateMode()) {
      this.loadCompany();
    }
  }

  private async loadCompany(): Promise<void> {
    const id = this.route.snapshot.params['id'];
    if (!id) return;

    this.loading.set(true);
    try {
      const response = await firstValueFrom(this.companyService.getCompany(id));
      if (response?.status === 'success') {
        this.company.set(response.data);
        this.formData = {
          name: response.data.name,
          industry: response.data.industry || '',
          website: response.data.website || '',
          description: response.data.description || '',
          status: response.data.status,
        };
      }
    } catch {
      this.error.set('Failed to load company.');
    } finally {
      this.loading.set(false);
    }
  }

  async save(): Promise<void> {
    if (!this.formData.name) return;

    this.saving.set(true);
    this.error.set(null);

    try {
      if (this.isCreateMode()) {
        await this.companyStore.createCompany({
          name: this.formData.name,
          industry: this.formData.industry || undefined,
          website: this.formData.website || undefined,
          description: this.formData.description || undefined,
        });
      } else {
        const id = this.route.snapshot.params['id'];
        await this.companyStore.updateCompany(id, {
          name: this.formData.name,
          industry: this.formData.industry || undefined,
          website: this.formData.website || undefined,
          description: this.formData.description || undefined,
          status: this.formData.status,
        });
      }
      this.router.navigate(['/app/companies']);
    } catch {
      this.error.set('Failed to save company.');
    } finally {
      this.saving.set(false);
    }
  }

  cancel(): void {
    this.router.navigate(['/app/companies']);
  }

  async deleteCompany(): Promise<void> {
    const confirmed = confirm('Are you sure you want to delete this company? This action cannot be undone.');
    if (!confirmed) return;

    const id = this.route.snapshot.params['id'];
    if (!id) return;

    try {
      await this.companyStore.deleteCompany(id);
      this.router.navigate(['/app/companies']);
    } catch {
      this.error.set('Failed to delete company.');
    }
  }
}
