import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { CompanyService } from '../../../data/services/company.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { PhAccordionItemComponent } from '../../../shared/components/ui/ph-accordion/ph-accordion.component';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-company-dna-editor',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    LoadingSpinnerComponent,
    PhAccordionItemComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center gap-4">
        <a
          [routerLink]="['/app/companies', companyId]"
          class="p-2 text-secondary-400 hover:text-white hover:bg-secondary-700 rounded-lg transition-colors"
        >
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </a>
        <div>
          <h1 class="text-2xl font-bold text-white">Brand DNA</h1>
          <p class="text-secondary-400 mt-1">
            Define your brand identity and communication tone
          </p>
        </div>
      </div>

      @if (loading()) {
        <app-loading-spinner message="Loading Brand DNA..." />
      } @else {
        <form (ngSubmit)="save()" class="space-y-4">
          <!-- Mission & Vision Section -->
          <ph-accordion-item title="Mission & Vision" [icon]="missionIcon">
            <div class="space-y-4">
              <div>
                <label for="dnaMission" class="block text-sm font-medium text-secondary-300 mb-2">
                  Mission
                </label>
                <textarea
                  [(ngModel)]="formData.mission"
                  name="mission"
                  id="dnaMission"
                  rows="3"
                  class="input-base resize-none"
                  placeholder="Why does your company exist? What is its main purpose?"
                ></textarea>
              </div>
              <div>
                <label for="dnaVision" class="block text-sm font-medium text-secondary-300 mb-2">
                  Vision
                </label>
                <textarea
                  [(ngModel)]="formData.vision"
                  name="vision"
                  id="dnaVision"
                  rows="3"
                  class="input-base resize-none"
                  placeholder="Where are you heading? How do you want to change the world?"
                ></textarea>
              </div>
            </div>
          </ph-accordion-item>

          <!-- Values Section -->
          <ph-accordion-item title="Values" [icon]="valuesIcon">
            <div class="flex flex-wrap gap-2 mb-4">
              @for (value of formData.values; track $index) {
                <span class="inline-flex items-center gap-1 px-3 py-1 bg-primary-600/20 text-primary-400 rounded-full">
                  {{ value }}
                  <button
                    type="button"
                    (click)="removeValue($index)"
                    class="hover:text-primary-300"
                  >
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </span>
              } @empty {
                <span class="text-secondary-500 text-sm">No values added yet</span>
              }
            </div>
            <div class="flex gap-2">
              <input
                type="text"
                [(ngModel)]="newValue"
                name="newValue"
                (keydown.enter)="addValue(); $event.preventDefault()"
                class="flex-1 input-base"
                placeholder="Add a value..."
              />
              <button
                type="button"
                (click)="addValue()"
                class="btn-base bg-primary-600 text-white hover:bg-primary-700"
              >
                Add
              </button>
            </div>
          </ph-accordion-item>

          <!-- Target Audience Section -->
          <ph-accordion-item title="Target Audience" [icon]="audienceIcon">
            <textarea
              [(ngModel)]="formData.targetAudience"
              name="targetAudience"
              id="dnaTargetAudience"
              rows="4"
              class="input-base resize-none"
              placeholder="Who are your ideal customers? What problems and needs do they have?"
            ></textarea>
          </ph-accordion-item>

          <!-- Tone of Voice Section -->
          <ph-accordion-item title="Tone of Voice" [icon]="toneIcon">
            <div class="space-y-6">
              <div>
                <div class="flex justify-between text-sm mb-2">
                  <span class="text-secondary-300">Formal</span>
                  <span class="text-secondary-400">{{ formData.toneFormalCasual }}</span>
                  <span class="text-secondary-300">Casual</span>
                </div>
                <input
                  type="range"
                  [(ngModel)]="formData.toneFormalCasual"
                  name="toneFormalCasual"
                  min="0"
                  max="100"
                  class="w-full h-2 bg-secondary-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
                />
              </div>

              <div>
                <div class="flex justify-between text-sm mb-2">
                  <span class="text-secondary-300">Serious</span>
                  <span class="text-secondary-400">{{ formData.toneSeriousPlayful }}</span>
                  <span class="text-secondary-300">Playful</span>
                </div>
                <input
                  type="range"
                  [(ngModel)]="formData.toneSeriousPlayful"
                  name="toneSeriousPlayful"
                  min="0"
                  max="100"
                  class="w-full h-2 bg-secondary-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
                />
              </div>

              <div>
                <div class="flex justify-between text-sm mb-2">
                  <span class="text-secondary-300">Respectful</span>
                  <span class="text-secondary-400">{{ formData.toneRespectfulIrreverent }}</span>
                  <span class="text-secondary-300">Irreverent</span>
                </div>
                <input
                  type="range"
                  [(ngModel)]="formData.toneRespectfulIrreverent"
                  name="toneRespectfulIrreverent"
                  min="0"
                  max="100"
                  class="w-full h-2 bg-secondary-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
                />
              </div>

              <div>
                <div class="flex justify-between text-sm mb-2">
                  <span class="text-secondary-300">Matter-of-fact</span>
                  <span class="text-secondary-400">{{ formData.toneMatterOfFactEnthusiastic }}</span>
                  <span class="text-secondary-300">Enthusiastic</span>
                </div>
                <input
                  type="range"
                  [(ngModel)]="formData.toneMatterOfFactEnthusiastic"
                  name="toneMatterOfFactEnthusiastic"
                  min="0"
                  max="100"
                  class="w-full h-2 bg-secondary-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
                />
              </div>
            </div>
          </ph-accordion-item>

          <!-- AI Instructions Section -->
          <ph-accordion-item title="AI Instructions" [icon]="aiIcon">
            <div>
              <p class="text-secondary-400 text-sm mb-4">
                Additional instructions the AI should follow when creating content.
              </p>
              <textarea
                [(ngModel)]="formData.aiInstructions"
                name="aiInstructions"
                rows="4"
                class="input-base resize-none"
                placeholder="e.g. Always mention certification, use local idioms, avoid anglicisms..."
              ></textarea>
            </div>
          </ph-accordion-item>

          <!-- Error -->
          @if (error()) {
            <div class="bg-danger-500/20 border border-danger-500/50 rounded-xl p-4">
              <p class="text-danger-400 text-sm">{{ error() }}</p>
            </div>
          }

          <!-- Actions -->
          <div class="flex items-center gap-4 pt-4">
            <button
              type="button"
              (click)="cancel()"
              class="btn-base bg-secondary-700 text-white hover:bg-secondary-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              [disabled]="saving()"
              class="btn-base bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              @if (saving()) {
                <app-loading-spinner size="sm" [inline]="true" />
              }
              Save Changes
            </button>
          </div>
        </form>
      }
    </div>
  `,
})
export class CompanyDnaEditorComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private companyService = inject(CompanyService);

  companyId = '';
  loading = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);

  newValue = '';

  formData = {
    mission: '',
    vision: '',
    values: [] as string[],
    targetAudience: '',
    toneFormalCasual: 50,
    toneSeriousPlayful: 50,
    toneRespectfulIrreverent: 50,
    toneMatterOfFactEnthusiastic: 50,
    aiInstructions: '',
  };

  // SVG icons for accordion items
  missionIcon = `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg>`;
  valuesIcon = `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>`;
  audienceIcon = `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>`;
  toneIcon = `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"/></svg>`;
  aiIcon = `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>`;

  ngOnInit(): void {
    this.companyId = this.route.snapshot.params['id'];
    if (this.companyId) {
      this.loadDNA();
    }
  }

  private async loadDNA(): Promise<void> {
    this.loading.set(true);
    try {
      const response = await firstValueFrom(this.companyService.getCompanyDNA(this.companyId));
      if (response?.status === 'success') {
        const dna = response.data;
        this.formData = {
          mission: dna.mission || '',
          vision: dna.vision || '',
          values: dna.values || [],
          targetAudience: dna.targetAudience || '',
          toneFormalCasual: dna.toneFormalCasual ?? 50,
          toneSeriousPlayful: dna.toneSeriousPlayful ?? 50,
          toneRespectfulIrreverent: dna.toneRespectfulIrreverent ?? 50,
          toneMatterOfFactEnthusiastic: dna.toneMatterOfFactEnthusiastic ?? 50,
          aiInstructions: dna.aiInstructions || '',
        };
      }
    } catch {
      // New DNA, keep defaults
    } finally {
      this.loading.set(false);
    }
  }

  addValue(): void {
    const value = this.newValue.trim();
    if (value && !this.formData.values.includes(value)) {
      this.formData.values = [...this.formData.values, value];
      this.newValue = '';
    }
  }

  removeValue(index: number): void {
    this.formData.values = this.formData.values.filter((_, i) => i !== index);
  }

  async save(): Promise<void> {
    this.saving.set(true);
    this.error.set(null);

    try {
      await firstValueFrom(
        this.companyService.updateCompanyDNA(this.companyId, {
          mission: this.formData.mission || undefined,
          vision: this.formData.vision || undefined,
          values: this.formData.values,
          targetAudience: this.formData.targetAudience || undefined,
          toneFormalCasual: this.formData.toneFormalCasual,
          toneSeriousPlayful: this.formData.toneSeriousPlayful,
          toneRespectfulIrreverent: this.formData.toneRespectfulIrreverent,
          toneMatterOfFactEnthusiastic: this.formData.toneMatterOfFactEnthusiastic,
          aiInstructions: this.formData.aiInstructions || undefined,
        })
      );
      this.router.navigate(['/app/companies', this.companyId]);
    } catch {
      this.error.set('Failed to save Brand DNA.');
    } finally {
      this.saving.set(false);
    }
  }

  cancel(): void {
    this.router.navigate(['/app/companies', this.companyId]);
  }
}
