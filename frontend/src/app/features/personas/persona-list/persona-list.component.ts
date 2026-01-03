import { ChangeDetectionStrategy, Component, inject, OnInit, effect, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PersonaStore } from '../../../core/stores/persona.store';
import { CompanyStore } from '../../../core/stores/company.store';
import { PersonaService } from '../../../data/services/persona.service';
import { Persona } from '../../../core/models';
import { PersonaCardComponent } from '../components/persona-card/persona-card.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { PhCheckboxComponent } from '../../../shared/components/ui/ph-checkbox/ph-checkbox.component';
import { PhBadgeComponent } from '../../../shared/components/ui/ph-badge/ph-badge.component';
import { firstValueFrom } from 'rxjs';

const MAX_SELECTION = 3;

@Component({
  selector: 'app-persona-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    PersonaCardComponent,
    LoadingSpinnerComponent,
    PhCheckboxComponent,
    PhBadgeComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-white">Personas</h1>
          <p class="text-secondary-400 mt-1">
            @if (companyStore.currentCompany()) {
              Content authors for {{ companyStore.currentCompany()?.name }}
            } @else {
              Select a company to view personas
            }
          </p>
        </div>

        <div class="flex items-center gap-4">
          <!-- Active filter -->
          <div class="flex items-center gap-2 bg-secondary-800 rounded-lg p-1">
            <button
              (click)="showInactive.set(false)"
              class="px-3 py-1.5 text-sm font-medium rounded transition-colors"
              [class.bg-primary-600]="!showInactive()"
              [class.text-white]="!showInactive()"
              [class.text-secondary-400]="showInactive()"
              [ngClass]="{'hover:text-white': showInactive()}"
            >
              Active ({{ activeCount() }})
            </button>
            <button
              (click)="showInactive.set(true)"
              class="px-3 py-1.5 text-sm font-medium rounded transition-colors"
              [class.bg-primary-600]="showInactive()"
              [class.text-white]="showInactive()"
              [class.text-secondary-400]="!showInactive()"
              [ngClass]="{'hover:text-white': !showInactive()}"
            >
              All ({{ totalCount() }})
            </button>
          </div>
        </div>
      </div>

      @if (!companyStore.currentCompany()) {
        <div class="card-base p-12 text-center">
          <div class="w-16 h-16 bg-secondary-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-secondary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h3 class="text-white font-semibold text-lg mb-2">Select a company</h3>
          <p class="text-secondary-400">
            To view personas, first select a company from the top menu.
          </p>
        </div>
      } @else if (personaStore.loading()) {
        <app-loading-spinner message="Loading personas..." />
      } @else if (filteredPersonas().length === 0) {
        <div class="card-base p-12 text-center">
          <div class="w-16 h-16 bg-secondary-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-secondary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <h3 class="text-white font-semibold text-lg mb-2">
            {{ showInactive() ? 'No personas' : 'No active personas' }}
          </h3>
          <p class="text-secondary-400">
            {{ showInactive()
              ? 'No personas have been created for this company yet.'
              : 'All personas are deactivated.' }}
          </p>
        </div>
      } @else {
        <!-- Selection Info -->
        @if (personaStore.selectedPersonaIds().length > 0) {
          <div class="card-base p-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <ph-badge variant="primary">
                  {{ personaStore.selectedPersonaIds().length }}/{{ MAX_SELECTION }} selected
                </ph-badge>
                <span class="text-secondary-400 text-sm">
                  Select up to {{ MAX_SELECTION }} personas for content generation
                </span>
              </div>
              <div class="flex items-center gap-2">
                <button
                  (click)="clearSelection()"
                  class="btn-base bg-secondary-700 text-secondary-300 hover:bg-secondary-600 text-sm"
                >
                  Clear
                </button>
                <button
                  (click)="confirmSelection()"
                  [disabled]="personaStore.selectedPersonaIds().length === 0"
                  class="btn-base bg-primary-600 text-white hover:bg-primary-700 text-sm disabled:opacity-50"
                >
                  Confirm Selection
                </button>
              </div>
            </div>
          </div>
        }

        <!-- Persona Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (persona of filteredPersonas(); track persona.id) {
            <app-persona-card
              [persona]="persona"
              [selected]="isSelected(persona.id)"
              [selectable]="canSelect(persona.id)"
              (activeToggled)="togglePersonaActive(persona)"
              (selectionToggled)="toggleSelection(persona.id)"
            />
          }
        </div>
      }

      <!-- Info -->
      @if (companyStore.currentCompany() && personaStore.personas().length > 0) {
        <div class="bg-secondary-800/50 rounded-xl border border-secondary-700 p-4">
          <div class="flex items-start gap-3">
            <svg class="w-5 h-5 text-primary-400 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p class="text-secondary-300 text-sm">
                Personas are fictional authors who write content in a specific style.
                Each persona has a unique voice and personality reflected in the content.
              </p>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class PersonaListComponent implements OnInit {
  protected personaStore = inject(PersonaStore);
  protected companyStore = inject(CompanyStore);
  private personaService = inject(PersonaService);

  showInactive = signal(false);

  protected readonly MAX_SELECTION = MAX_SELECTION;

  filteredPersonas = computed(() => {
    const personas = this.personaStore.personas();
    if (this.showInactive()) {
      return personas;
    }
    return personas.filter((p) => p.isActive && p.isSelected);
  });

  activeCount = computed(() => {
    return this.personaStore.personas().filter((p) => p.isActive && p.isSelected).length;
  });

  totalCount = computed(() => {
    return this.personaStore.personas().length;
  });

  constructor() {
    effect(() => {
      const company = this.companyStore.currentCompany();
      if (company) {
        this.personaStore.loadPersonas(company.id);
      }
    });
  }

  ngOnInit(): void {
    const company = this.companyStore.currentCompany();
    if (company) {
      this.personaStore.loadPersonas(company.id);
    }
  }

  isSelected(personaId: string): boolean {
    return this.personaStore.selectedPersonaIds().includes(personaId);
  }

  canSelect(personaId: string): boolean {
    const selectedIds = this.personaStore.selectedPersonaIds();
    return selectedIds.includes(personaId) || selectedIds.length < MAX_SELECTION;
  }

  toggleSelection(personaId: string): void {
    if (this.canSelect(personaId)) {
      this.personaStore.togglePersonaSelection(personaId);
    }
  }

  clearSelection(): void {
    this.personaStore.setSelectedPersonas([]);
  }

  async confirmSelection(): Promise<void> {
    const company = this.companyStore.currentCompany();
    if (!company) return;

    try {
      await this.personaStore.confirmPersonaSelection({
        companyId: company.id,
        personaIds: this.personaStore.selectedPersonaIds(),
      });
    } catch {
      // Error handled in store
    }
  }

  async togglePersonaActive(persona: Persona): Promise<void> {
    try {
      await firstValueFrom(
        this.personaService.togglePersonaActive(persona.id, !persona.isActive)
      );
      const company = this.companyStore.currentCompany();
      if (company) {
        this.personaStore.loadPersonas(company.id);
      }
    } catch {
      // Error handled silently
    }
  }
}
