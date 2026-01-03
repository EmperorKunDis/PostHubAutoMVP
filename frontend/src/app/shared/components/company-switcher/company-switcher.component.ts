import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CompanyStore } from '../../../core/stores/company.store';
import { Company } from '../../../core/models';

@Component({
  selector: 'app-company-switcher',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="relative">
      <button
        (click)="isOpen = !isOpen"
        class="flex items-center gap-2 px-4 py-2 bg-secondary-700 rounded-lg hover:bg-secondary-600 transition-colors"
      >
        @if (currentCompany()) {
          <div class="flex items-center gap-2">
            @if (currentCompany()?.logoUrl) {
              <img
                [src]="currentCompany()?.logoUrl"
                [alt]="currentCompany()?.name"
                class="w-6 h-6 rounded-full object-cover"
              />
            } @else {
              <div class="w-6 h-6 rounded-full bg-primary-600 flex items-center justify-center text-xs font-bold text-white">
                {{ getInitials(currentCompany()?.name || '') }}
              </div>
            }
            <span class="text-white font-medium">{{ currentCompany()?.name }}</span>
          </div>
        } @else {
          <span class="text-secondary-400">Vybrat firmu</span>
        }
        <svg
          class="w-4 h-4 text-secondary-400 transition-transform"
          [class.rotate-180]="isOpen"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      @if (isOpen) {
        <div
          class="absolute top-full left-0 mt-2 w-72 bg-secondary-800 border border-secondary-700 rounded-lg shadow-xl z-50 overflow-hidden"
        >
          <div class="max-h-64 overflow-y-auto">
            @for (company of companies(); track company.id) {
              <button
                type="button"
                (click)="selectCompany(company)"
                class="w-full px-4 py-3 text-left hover:bg-secondary-700 transition-colors flex items-center gap-3 cursor-pointer"
                [class.bg-primary-600]="company.id === currentCompany()?.id"
              >
                @if (company.logoUrl) {
                  <img
                    [src]="company.logoUrl"
                    [alt]="company.name"
                    class="w-8 h-8 rounded-full object-cover"
                  />
                } @else {
                  <div class="w-8 h-8 rounded-full bg-secondary-600 flex items-center justify-center text-sm font-bold text-white">
                    {{ getInitials(company.name) }}
                  </div>
                }
                <div class="flex-1 min-w-0">
                  <p class="text-white font-medium truncate">{{ company.name }}</p>
                  @if (company.industry) {
                    <p class="text-secondary-400 text-sm truncate">{{ company.industry }}</p>
                  }
                </div>
                @if (company.pendingApprovals && company.pendingApprovals > 0) {
                  <span class="px-2 py-0.5 bg-warning-500 text-white text-xs font-medium rounded-full">
                    {{ company.pendingApprovals }}
                  </span>
                }
                @if (company.id === currentCompany()?.id) {
                  <svg class="w-5 h-5 text-primary-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                  </svg>
                }
              </button>
            }
          </div>

          @if (canAddCompany()) {
            <button
              type="button"
              (click)="addCompany()"
              class="w-full px-4 py-3 text-left border-t border-secondary-700 text-primary-400 hover:bg-secondary-700 transition-colors flex items-center gap-3 cursor-pointer"
            >
              <div class="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center">
                <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <span class="font-medium">Přidat firmu</span>
            </button>
          }
        </div>

        <button
          type="button"
          class="fixed inset-0 z-40 cursor-default"
          (click)="isOpen = false"
          aria-label="Close dropdown"
        ></button>
      }
    </div>
  `,
})
export class CompanySwitcherComponent {
  private companyStore = inject(CompanyStore);
  private router = inject(Router);

  isOpen = false;

  companies = this.companyStore.companies;
  currentCompany = this.companyStore.currentCompany;
  canAddCompany = this.companyStore.canAddCompany;

  selectCompany(company: Company): void {
    this.companyStore.setCurrentCompany(company);
    this.isOpen = false;
  }

  addCompany(): void {
    this.isOpen = false;
    this.router.navigate(['/app/companies/new']);
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map((word) => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }
}
