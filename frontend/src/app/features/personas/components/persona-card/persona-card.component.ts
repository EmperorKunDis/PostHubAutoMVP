import { ChangeDetectionStrategy, Component, input, output, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Persona } from '../../../../core/models';
import { PhBadgeComponent } from '../../../../shared/components/ui/ph-badge/ph-badge.component';
import { PhCheckboxComponent } from '../../../../shared/components/ui/ph-checkbox/ph-checkbox.component';

@Component({
  selector: 'app-persona-card',
  standalone: true,
  imports: [CommonModule, RouterModule, PhBadgeComponent, PhCheckboxComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="card-base hover:shadow-hover overflow-hidden transition-all duration-200 group h-full flex flex-col"
      [class.opacity-60]="!persona().isActive"
      [class.ring-2]="selected()"
      [class.ring-primary-500]="selected()"
    >
      <!-- Header with gradient -->
      <div class="h-20 bg-gradient-to-br from-primary-600 to-purple-600 relative flex-shrink-0">
        <!-- Selection checkbox -->
        @if (selectable()) {
          <div class="absolute top-2 left-2">
            <button
              type="button"
              (click)="onSelectionToggle($event)"
              class="w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all hover:border-white"
              [class.bg-primary-600]="selected()"
              [class.border-primary-600]="selected()"
              [class.bg-white]="!selected()"
              [class.bg-opacity-20]="!selected()"
              [class.border-white]="!selected()"
              [class.border-opacity-50]="!selected()"
            >
              @if (selected()) {
                <svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              }
            </button>
          </div>
        }

        @if (!persona().isActive) {
          <div class="absolute top-2 right-2 px-2 py-0.5 bg-black/50 text-white text-xs rounded-full">
            Inactive
          </div>
        }
      </div>

      <!-- Avatar -->
      <div class="px-4 -mt-10 relative z-10">
        <div class="w-20 h-20 rounded-xl border-4 border-white overflow-hidden bg-secondary-700">
          @if (persona().avatarUrl) {
            <img
              [src]="persona().avatarUrl"
              [alt]="persona().name"
              class="w-full h-full object-cover"
            />
          } @else {
            <div class="w-full h-full bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
              <span class="text-white font-bold text-xl">
                {{ initials() }}
              </span>
            </div>
          }
        </div>
      </div>

      <!-- Content -->
      <div class="p-4 pt-2 flex-1 flex flex-col">
        <h3 class="text-white font-semibold text-lg">{{ persona().name }}</h3>
        <p class="text-secondary-400 text-sm">{{ persona().jobTitlePublic || 'Content Creator' }}</p>

        <!-- Tags -->
        <div class="flex flex-wrap gap-2 mt-3">
          <ph-badge variant="primary">
            {{ archetypeLabel() }}
          </ph-badge>
          <ph-badge variant="violet">
            {{ persona().mbti }}
          </ph-badge>
        </div>

        <!-- Brief -->
        <p class="text-secondary-300 text-sm mt-3 line-clamp-2 flex-1">
          {{ persona().bio || 'AI-generated persona.' }}
        </p>

        <!-- Writing Style Chips -->
        <div class="mt-4 pt-4 border-t border-gray-100">
          <p class="text-secondary-400 text-xs uppercase mb-2">Writing Style</p>
          <div class="flex flex-wrap gap-1">
            <span class="px-2 py-0.5 bg-secondary-700 text-secondary-300 text-xs rounded-full capitalize">
              {{ persona().vocabularyLevel || 'professional' }}
            </span>
            @if (persona().sentenceStyle) {
              <span class="px-2 py-0.5 bg-secondary-700 text-secondary-300 text-xs rounded-full capitalize">
                {{ persona().sentenceStyle }}
              </span>
            }
            @if (persona().emojiUsage && persona().emojiUsage !== 'none') {
              <span class="px-2 py-0.5 bg-secondary-700 text-secondary-300 text-xs rounded-full">
                Emoji: {{ persona().emojiUsage }}
              </span>
            }
          </div>
        </div>

        <!-- Actions -->
        <div class="flex items-center gap-2 mt-4">
          <a
            [routerLink]="['/app/personas', persona().id]"
            class="flex-1 btn-base bg-secondary-700 text-white hover:bg-secondary-600 text-sm text-center"
          >
            Detail
          </a>
          <button
            (click)="onActiveToggle()"
            class="btn-base text-sm hover:opacity-80"
            [class.bg-warning-600]="persona().isActive"
            [class.bg-opacity-20]="true"
            [class.text-warning-400]="persona().isActive"
            [class.bg-success-600]="!persona().isActive"
            [class.text-success-400]="!persona().isActive"
          >
            {{ persona().isActive ? 'Deactivate' : 'Activate' }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class PersonaCardComponent {
  // Signal inputs
  persona = input.required<Persona>();
  selected = input(false);
  selectable = input(true);

  // Signal outputs
  activeToggled = output<void>();
  selectionToggled = output<void>();

  // Computed values
  initials = computed(() => {
    const name = this.persona().name;
    return name
      .split(' ')
      .map((word) => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  });

  archetypeLabel = computed(() => {
    const archetype = this.persona().archetype;
    const labels: Record<string, string> = {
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
  });

  onActiveToggle(): void {
    this.activeToggled.emit();
  }

  onSelectionToggle(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.selectionToggled.emit();
  }
}
