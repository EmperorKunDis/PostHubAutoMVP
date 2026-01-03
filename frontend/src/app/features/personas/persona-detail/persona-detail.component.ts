import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { PersonaService } from '../../../data/services/persona.service';
import { Persona } from '../../../core/models';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { PhBadgeComponent } from '../../../shared/components/ui/ph-badge/ph-badge.component';
import { PhAvatarComponent } from '../../../shared/components/ui/ph-avatar/ph-avatar.component';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-persona-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, LoadingSpinnerComponent, PhBadgeComponent, PhAvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center gap-4">
        <a
          routerLink="/app/personas"
          class="p-2 text-secondary-400 hover:text-white hover:bg-secondary-700 rounded-lg transition-colors"
        >
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </a>
        <div>
          <h1 class="text-2xl font-bold text-white">
            {{ persona()?.name || 'Persona Detail' }}
          </h1>
          <p class="text-secondary-400 mt-1">
            {{ persona()?.jobTitlePublic || 'Content Creator' }}
          </p>
        </div>
      </div>

      @if (loading()) {
        <app-loading-spinner message="Loading persona..." />
      } @else if (persona()) {
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Main Info -->
          <div class="lg:col-span-2 space-y-6">
            <!-- Overview Card -->
            <div class="card-base overflow-hidden">
              <div class="h-32 bg-gradient-to-br from-primary-600 to-purple-600"></div>
              <div class="p-6 -mt-16 relative">
                <div class="flex items-end gap-4">
                  <div class="w-24 h-24 rounded-xl border-4 border-white overflow-hidden bg-secondary-700 flex-shrink-0">
                    @if (persona()?.avatarUrl) {
                      <img
                        [src]="persona()?.avatarUrl"
                        [alt]="persona()?.name"
                        class="w-full h-full object-cover"
                      />
                    } @else {
                      <div class="w-full h-full bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
                        <span class="text-white font-bold text-2xl">
                          {{ getInitials(persona()!.name) }}
                        </span>
                      </div>
                    }
                  </div>
                  <div class="pb-1 flex items-center gap-2 flex-wrap">
                    <ph-badge variant="primary">
                      {{ getArchetypeLabel(persona()!.archetype) }}
                    </ph-badge>
                    <ph-badge variant="violet">
                      {{ persona()!.mbti }}
                    </ph-badge>
                    <ph-badge variant="default">
                      {{ persona()!.age }} years
                    </ph-badge>
                  </div>
                </div>

                <div class="mt-6">
                  <h3 class="text-secondary-400 text-xs uppercase mb-2">Bio</h3>
                  <p class="text-secondary-200 leading-relaxed">
                    {{ persona()!.bio || 'AI-generated persona.' }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Psychology Tab -->
            <div class="card-base p-6">
              <h2 class="text-lg font-semibold text-white mb-4">Psychology</h2>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 class="text-secondary-400 text-xs uppercase mb-2">Motivators</h4>
                  <ul class="space-y-1">
                    @for (item of persona()!.motivators || []; track item) {
                      <li class="text-secondary-300 text-sm flex items-start gap-2">
                        <svg class="w-4 h-4 text-success-400 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                        </svg>
                        {{ item }}
                      </li>
                    } @empty {
                      <li class="text-secondary-500 text-sm">No motivators defined</li>
                    }
                  </ul>
                </div>
                <div>
                  <h4 class="text-secondary-400 text-xs uppercase mb-2">Frustrations</h4>
                  <ul class="space-y-1">
                    @for (item of persona()!.frustrations || []; track item) {
                      <li class="text-secondary-300 text-sm flex items-start gap-2">
                        <svg class="w-4 h-4 text-warning-400 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
                        </svg>
                        {{ item }}
                      </li>
                    } @empty {
                      <li class="text-secondary-500 text-sm">No frustrations defined</li>
                    }
                  </ul>
                </div>
                <div>
                  <h4 class="text-secondary-400 text-xs uppercase mb-2">Values</h4>
                  <div class="flex flex-wrap gap-2">
                    @for (item of persona()!.values || []; track item) {
                      <span class="px-2 py-1 bg-secondary-700 text-secondary-300 text-sm rounded-full">
                        {{ item }}
                      </span>
                    } @empty {
                      <span class="text-secondary-500 text-sm">No values defined</span>
                    }
                  </div>
                </div>
                <div>
                  <h4 class="text-secondary-400 text-xs uppercase mb-2">Expertise Topics</h4>
                  <ul class="space-y-1">
                    @for (item of persona()!.expertiseTopics || []; track item) {
                      <li class="text-secondary-300 text-sm">- {{ item }}</li>
                    } @empty {
                      <li class="text-secondary-500 text-sm">No expertise topics defined</li>
                    }
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <!-- Sidebar -->
          <div class="space-y-6">
            <!-- Writing Style -->
            <div class="card-base p-6">
              <h2 class="text-lg font-semibold text-white mb-4">Writing Style</h2>
              <div class="space-y-4">
                <div>
                  <p class="text-secondary-400 text-xs uppercase mb-1">Vocabulary Level</p>
                  <p class="text-white capitalize">{{ persona()!.vocabularyLevel || 'professional' }}</p>
                </div>
                <div>
                  <p class="text-secondary-400 text-xs uppercase mb-1">Sentence Style</p>
                  <p class="text-white capitalize">{{ persona()!.sentenceStyle || 'mixed' }}</p>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <p class="text-secondary-400 text-xs uppercase mb-1">Formality</p>
                    <p class="text-white">{{ persona()!.formalityLevel || 50 }}/100</p>
                  </div>
                  <div>
                    <p class="text-secondary-400 text-xs uppercase mb-1">Humor</p>
                    <p class="text-white">{{ persona()!.humorLevel || 50 }}/100</p>
                  </div>
                </div>
                <div class="flex items-center gap-4">
                  <div class="flex items-center gap-2">
                    <span
                      class="w-3 h-3 rounded-full"
                      [class.bg-success-400]="persona()!.emojiUsage !== 'none'"
                      [class.bg-secondary-600]="persona()!.emojiUsage === 'none'"
                    ></span>
                    <span class="text-secondary-300 text-sm">Emoji ({{ persona()!.emojiUsage || 'moderate' }})</span>
                  </div>
                </div>
                @if (persona()!.signaturePhrases && persona()!.signaturePhrases.length > 0) {
                  <div>
                    <p class="text-secondary-400 text-xs uppercase mb-1">Signature Phrases</p>
                    <div class="flex flex-wrap gap-2">
                      @for (phrase of persona()!.signaturePhrases; track phrase) {
                        <span class="px-2 py-1 bg-primary-600/20 text-primary-400 text-sm rounded-full italic">
                          "{{ phrase }}"
                        </span>
                      }
                    </div>
                  </div>
                }
              </div>
            </div>

            <!-- Visual Style -->
            <div class="card-base p-6">
              <h2 class="text-lg font-semibold text-white mb-4">Visual Style</h2>
              <div class="space-y-4">
                <div>
                  <p class="text-secondary-400 text-xs uppercase mb-2">Color Palette</p>
                  <div class="flex gap-2">
                    @for (color of persona()!.colorPalette || []; track color) {
                      <div
                        class="w-8 h-8 rounded-lg border border-secondary-600"
                        [style.backgroundColor]="color"
                        [title]="color"
                      ></div>
                    } @empty {
                      <span class="text-secondary-500 text-sm">No colors defined</span>
                    }
                  </div>
                </div>
                <div>
                  <p class="text-secondary-400 text-xs uppercase mb-1">Visual Style</p>
                  <p class="text-white capitalize">{{ persona()!.visualStyle || 'Clean and minimal' }}</p>
                </div>
              </div>
            </div>

            <!-- Status -->
            <div class="card-base p-6">
              <h2 class="text-lg font-semibold text-white mb-4">Status</h2>
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span
                    class="w-3 h-3 rounded-full"
                    [class.bg-success-400]="persona()!.isActive"
                    [class.bg-secondary-600]="!persona()!.isActive"
                  ></span>
                  <span class="text-secondary-300">
                    {{ persona()!.isActive ? 'Active' : 'Inactive' }}
                  </span>
                </div>
                <button
                  (click)="toggleActive()"
                  class="btn-base text-sm hover:opacity-80"
                  [class.bg-warning-600]="persona()!.isActive"
                  [class.bg-opacity-20]="true"
                  [class.text-warning-400]="persona()!.isActive"
                  [class.bg-success-600]="!persona()!.isActive"
                  [class.text-success-400]="!persona()!.isActive"
                >
                  {{ persona()!.isActive ? 'Deactivate' : 'Activate' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class PersonaDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private personaService = inject(PersonaService);

  persona = signal<Persona | null>(null);
  loading = signal(false);

  ngOnInit(): void {
    this.loadPersona();
  }

  private async loadPersona(): Promise<void> {
    const id = this.route.snapshot.params['id'];
    if (!id) return;

    this.loading.set(true);
    try {
      const response = await firstValueFrom(this.personaService.getPersona(id));
      if (response?.status === 'success') {
        this.persona.set(response.data);
      }
    } catch {
      this.router.navigate(['/app/personas']);
    } finally {
      this.loading.set(false);
    }
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map((word) => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  getArchetypeLabel(archetype: string): string {
    const labels: Record<string, string> = {
      thought_leader: 'Thought Leader',
      storyteller: 'Storyteller',
      educator: 'Educator',
      entertainer: 'Entertainer',
      advocate: 'Advocate',
      analyst: 'Analyst',
      visionary: 'Visionary',
      curator: 'Curator',
      innocent: 'Innocent',
      everyman: 'Everyman',
      hero: 'Hero',
      outlaw: 'Outlaw',
      explorer: 'Explorer',
      creator: 'Creator',
      ruler: 'Ruler',
      magician: 'Magician',
      lover: 'Lover',
      caregiver: 'Caregiver',
      jester: 'Jester',
      sage: 'Sage',
    };
    return labels[archetype] || archetype;
  }

  async toggleActive(): Promise<void> {
    const p = this.persona();
    if (!p) return;

    try {
      const response = await firstValueFrom(
        this.personaService.togglePersonaActive(p.id, !p.isActive)
      );
      if (response?.status === 'success') {
        this.persona.set(response.data);
      }
    } catch {
      // Error handled silently
    }
  }
}
