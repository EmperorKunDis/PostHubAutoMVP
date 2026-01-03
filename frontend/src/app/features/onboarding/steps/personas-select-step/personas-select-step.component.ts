import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  computed,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PersonaStore } from '../../../../core/stores/persona.store';
import { AuthStore } from '../../../../core/stores/auth.store';
import { Persona } from '../../../../core/models';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-personas-select-step',
  standalone: true,
  imports: [CommonModule, LoadingSpinnerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8">
      <div class="text-center">
        <h1 class="text-3xl font-bold text-white mb-2">Vyberte sve persony</h1>
        <p class="text-secondary-400">
          Vyberte {{ maxPersonas() }} persony, ktere budou vytvaret obsah pro vasi firmu.
        </p>
      </div>

      <!-- Selection Counter -->
      <div class="flex items-center justify-center gap-2">
        <span
          class="text-lg font-bold"
          [class.text-primary-400]="isSelectionComplete()"
          [class.text-warning-400]="!isSelectionComplete() && selectedCount() > 0"
          [class.text-secondary-400]="selectedCount() === 0"
        >
          {{ selectedCount() }} / {{ maxPersonas() }}
        </span>
        <span class="text-secondary-400">vybrano</span>
      </div>

      @if (personaStore.loading()) {
        <div class="flex flex-col items-center py-12">
          <app-loading-spinner size="lg" />
          <p class="text-secondary-400 mt-4">Nacitam persony...</p>
        </div>
      } @else if (personaStore.personas().length === 0) {
        <!-- Empty State -->
        <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-8 text-center">
          <div class="w-16 h-16 bg-secondary-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-secondary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <h3 class="text-white font-semibold mb-2">Zadne persony</h3>
          <p class="text-secondary-400 text-sm mb-4">Nebyly nalezeny zadne persony. Zkuste generovani znovu.</p>
          <button
            (click)="goBack()"
            class="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white font-medium rounded-lg transition-colors"
          >
            Zpet na generovani
          </button>
        </div>
      } @else {
        <!-- Persona Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          @for (persona of personaStore.personas(); track persona.id) {
            <button
              (click)="togglePersona(persona)"
              [disabled]="isDisabled(persona)"
              class="relative bg-secondary-800 rounded-xl border-2 p-4 text-left transition-all hover:border-secondary-600"
              [class.border-primary-500]="isSelected(persona)"
              [class.ring-2]="isSelected(persona)"
              [class.ring-primary-500]="isSelected(persona)"
              [class.border-secondary-700]="!isSelected(persona)"
              [class.opacity-50]="isDisabled(persona)"
              [class.cursor-not-allowed]="isDisabled(persona)"
            >
              <!-- Selection Indicator -->
              @if (isSelected(persona)) {
                <div class="absolute top-3 right-3 w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center">
                  <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                  </svg>
                </div>
              }

              <div class="flex items-start gap-4">
                <!-- Avatar -->
                <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center flex-shrink-0 overflow-hidden">
                  @if (persona.avatarUrl) {
                    <img
                      [src]="persona.avatarUrl"
                      [alt]="persona.name"
                      class="w-full h-full object-cover"
                    />
                  } @else {
                    <span class="text-white font-bold text-lg">
                      {{ getInitials(persona.name) }}
                    </span>
                  }
                </div>

                <div class="flex-1 min-w-0">
                  <h3 class="text-white font-semibold">{{ persona.name }}</h3>
                  <p class="text-secondary-400 text-sm">{{ persona.jobTitlePublic || 'Content Creator' }}</p>

                  <!-- Archetype Badge -->
                  <span class="inline-block mt-2 px-2 py-0.5 bg-primary-600/20 text-primary-400 text-xs font-medium rounded-full">
                    {{ getArchetypeLabel(persona.archetype) }}
                  </span>
                </div>
              </div>

              <!-- Brief Description -->
              <p class="text-secondary-300 text-sm mt-3 line-clamp-2">
                {{ persona.bio || 'AI-generated persona ready to create content for your brand.' }}
              </p>

              <!-- Writing Style Preview -->
              <div class="mt-3 pt-3 border-t border-secondary-700">
                <div class="flex flex-wrap gap-2">
                  <span class="px-2 py-0.5 bg-secondary-700 text-secondary-300 text-xs rounded">
                    {{ persona.vocabularyLevel || 'professional' }}
                  </span>
                  @if (persona.mbti) {
                    <span class="px-2 py-0.5 bg-secondary-700 text-secondary-300 text-xs rounded">
                      MBTI: {{ persona.mbti }}
                    </span>
                  }
                </div>
              </div>
            </button>
          }
        </div>

        <!-- Selection Hint -->
        @if (!isSelectionComplete() && selectedCount() > 0) {
          <div class="bg-warning-500/10 border border-warning-500/30 rounded-xl p-4">
            <div class="flex items-center gap-3">
              <svg class="w-5 h-5 text-warning-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p class="text-warning-400 text-sm">
                Vyberte jeste {{ maxPersonas() - selectedCount() }} {{ remainingText() }}.
              </p>
            </div>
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
        <div class="flex flex-col sm:flex-row gap-3">
          <button
            (click)="goBack()"
            class="flex-1 px-6 py-3 bg-secondary-700 hover:bg-secondary-600 text-white font-medium rounded-xl transition-colors"
          >
            Zpet
          </button>
          <button
            (click)="confirmSelection()"
            [disabled]="!isSelectionComplete() || saving()"
            class="flex-1 px-6 py-3 bg-primary-600 hover:bg-primary-500 text-white font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            @if (saving()) {
              <app-loading-spinner size="sm" [inline]="true" />
            }
            Pokracovat
          </button>
        </div>
      }
    </div>
  `,
})
export class PersonasSelectStepComponent implements OnInit {
  private readonly router = inject(Router);
  readonly personaStore = inject(PersonaStore);
  private readonly authStore = inject(AuthStore);

  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  readonly maxPersonas = computed(() => {
    const plan = this.authStore.subscriptionPlan();
    switch (plan) {
      case 'trial':
        return 2;
      case 'basic':
        return 3;
      case 'pro':
        return 6;
      case 'ultimate':
        return 12;
      default:
        return 3;
    }
  });

  readonly selectedCount = computed(() => this.personaStore.selectedPersonas().length);

  readonly isSelectionComplete = computed(
    () => this.selectedCount() === this.maxPersonas()
  );

  readonly remainingText = computed(() => {
    const remaining = this.maxPersonas() - this.selectedCount();
    if (remaining === 1) return 'personu';
    if (remaining >= 2 && remaining <= 4) return 'persony';
    return 'person';
  });

  ngOnInit(): void {
    const companyId = sessionStorage.getItem('onboarding_company_id');
    if (!companyId) {
      this.router.navigate(['/onboarding/company-search']);
      return;
    }

    if (this.personaStore.personas().length === 0) {
      this.personaStore.loadPersonas(companyId);
    }
  }

  isSelected(persona: Persona): boolean {
    return this.personaStore.selectedPersonas().some((p) => p.id === persona.id);
  }

  isDisabled(persona: Persona): boolean {
    return !this.isSelected(persona) && this.selectedCount() >= this.maxPersonas();
  }

  togglePersona(persona: Persona): void {
    if (this.isDisabled(persona)) return;
    this.personaStore.togglePersonaSelection(persona.id);
    this.error.set(null);
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map((word) => word[0])
      .filter(Boolean)
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  getArchetypeLabel(archetype: string): string {
    const labels: Record<string, string> = {
      innocent: 'Nevinny',
      everyman: 'Obycejny clovek',
      hero: 'Hrdina',
      outlaw: 'Rebel',
      explorer: 'Pruzkumnik',
      creator: 'Tvurce',
      ruler: 'Vladce',
      magician: 'Kouzelnik',
      lover: 'Milovnik',
      caregiver: 'Pecovatel',
      jester: 'Sasek',
      sage: 'Mudrc',
    };
    return labels[archetype] || archetype;
  }

  goBack(): void {
    this.router.navigate(['/onboarding/personas-generate']);
  }

  async confirmSelection(): Promise<void> {
    const companyId = sessionStorage.getItem('onboarding_company_id');
    if (!companyId) {
      this.error.set('Chybi ID firmy. Prosim zacnete znovu.');
      return;
    }

    const selectedIds = this.personaStore.selectedPersonas().map((p) => p.id);
    if (selectedIds.length !== this.maxPersonas()) {
      this.error.set(`Musite vybrat presne ${this.maxPersonas()} ${this.remainingText()}.`);
      return;
    }

    this.saving.set(true);
    this.error.set(null);

    try {
      await this.personaStore.confirmPersonaSelection({
        companyId,
        personaIds: selectedIds,
      });
      this.router.navigate(['/onboarding/platforms']);
    } catch {
      this.error.set('Nepodarilo se ulozit vyber. Zkuste to prosim znovu.');
    } finally {
      this.saving.set(false);
    }
  }
}
