
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface StepItem {
    id: string | number;
    label: string;
    description?: string;
    state: 'current' | 'complete' | 'upcoming';
    icon?: string;
}

@Component({
    selector: 'ph-steps',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <nav aria-label="Progress">
      <ol role="list" class="overflow-hidden bg-slate-800/30 rounded-xl border border-slate-700/50"
          [class.flex]="orientation() === 'horizontal'"
          [class.flex-col]="orientation() === 'vertical'"
          [class.divide-y]="orientation() === 'vertical'"
          [class.divide-slate-700_50]="orientation() === 'vertical'"
          [ngClass]="{'md:flex-row md:divide-y-0 md:divide-x': orientation() === 'responsive'}"
      >
        @for (step of steps(); track step.id; let last = $last) {
          <li class="relative overflow-hidden" [class.flex-1]="orientation() !== 'vertical'">
            <button class="group flex items-center w-full h-full text-left" (click)="stepClick.emit(step)">
              <!-- Status Bar for Current -->
              @if (step.state === 'current') {
                <span class="absolute top-0 left-0 h-full w-1 bg-brand-blue lg:bottom-0 lg:top-auto lg:h-1 lg:w-full" aria-hidden="true"></span>
              } @else if (step.state === 'complete') {
                <span class="absolute top-0 left-0 h-full w-1 bg-transparent hover:bg-brand-blue/50 transition-colors lg:bottom-0 lg:top-auto lg:h-1 lg:w-full" aria-hidden="true"></span>
              }

              <div class="flex items-center px-6 py-4 text-sm font-medium w-full">
                <span class="flex-shrink-0">
                  @if (step.state === 'complete') {
                    <span class="flex h-10 w-10 items-center justify-center rounded-full bg-brand-blue text-white ring-2 ring-brand-blue/30 group-hover:bg-brand-blue-600 transition-colors">
                      <svg class="h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path fill-rule="evenodd" d="M19.916 4.626a.75.75 0 01.208 1.04l-9 13.5a.75.75 0 01-1.154.114l-6-6a.75.75 0 011.06-1.06l5.353 5.353 8.493-12.739a.75.75 0 011.04-.208z" clip-rule="evenodd" />
                      </svg>
                    </span>
                  } @else if (step.state === 'current') {
                    <span class="flex h-10 w-10 items-center justify-center rounded-full border-2 border-brand-blue bg-slate-900 text-brand-blue ring-2 ring-brand-blue/30">
                      @if (step.icon) {
                        <span [innerHTML]="step.icon" class="w-5 h-5"></span>
                      } @else {
                        <span>{{ step.id }}</span>
                      }
                    </span>
                  } @else {
                    <span class="flex h-10 w-10 items-center justify-center rounded-full border-2 border-slate-600 bg-transparent text-slate-400 group-hover:border-slate-400 group-hover:text-slate-200 transition-colors">
                      @if (step.icon) {
                        <span [innerHTML]="step.icon" class="w-5 h-5"></span>
                      } @else {
                        <span>{{ step.id }}</span>
                      }
                    </span>
                  }
                </span>

                <div class="ml-4 flex min-w-0 flex-col">
                  <span class="text-xs font-semibold uppercase tracking-wide" 
                    [class.text-brand-blue]="step.state === 'current'"
                    [class.text-white]="step.state === 'complete'"
                    [class.text-slate-500]="step.state === 'upcoming'"
                  >
                    @if (step.state === 'complete') { Completed }
                    @else if (step.state === 'current') { Current }
                    @else { Upcoming }
                  </span>
                  <span class="text-sm font-medium"
                    [class.text-white]="step.state === 'complete' || step.state === 'current'"
                    [class.text-slate-400]="step.state === 'upcoming'"
                  >{{ step.label }}</span>
                  @if (step.description) {
                    <span class="text-xs text-slate-500 mt-0.5 truncate">{{ step.description }}</span>
                  }
                </div>
              </div>
            </button>
            
            <!-- Separator Arrow -->
            @if (!last && orientation() === 'responsive') {
              <div class="hidden md:block absolute top-0 right-0 h-full w-5" aria-hidden="true">
                <svg class="h-full w-full text-slate-700/50" viewBox="0 0 22 80" fill="none" preserveAspectRatio="none">
                  <path d="M0 -2L20 40L0 82" vector-effect="non-scaling-stroke" stroke="currentcolor" stroke-linejoin="round" />
                </svg>
              </div>
            }
          </li>
        }
      </ol>
    </nav>
  `,
    styles: [`
    :host { display: block; }
    .divide-slate-700_50 > :not([hidden]) ~ :not([hidden]) {
      --tw-divide-y-reverse: 0;
      border-top-width: calc(1px * calc(1 - var(--tw-divide-y-reverse)));
      border-bottom-width: calc(1px * var(--tw-divide-y-reverse));
      border-color: rgba(51, 65, 85, 0.5);
    }
  `]
})
export class PhStepsComponent {
    steps = input.required<StepItem[]>();
    orientation = input<'horizontal' | 'vertical' | 'responsive'>('responsive');
    stepClick = output<StepItem>();
}
