import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';

interface OnboardingStep {
  path: string;
  label: string;
  number: number;
}

@Component({
  selector: 'app-onboarding-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-secondary-900">
      <!-- Header -->
      <header class="fixed top-0 left-0 right-0 h-16 bg-secondary-800 border-b border-secondary-700 z-40">
        <div class="h-full max-w-4xl mx-auto px-4 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 bg-gradient-to-br from-primary-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span class="text-white font-bold text-sm">PH</span>
            </div>
            <span class="text-white font-bold text-xl">PostHub</span>
          </div>

          @if (currentStep() < 8) {
            <button
              (click)="skipOnboarding()"
              class="text-secondary-400 hover:text-white text-sm transition-colors"
            >
              Preskocit
            </button>
          }
        </div>
      </header>

      <!-- Progress bar -->
      <div class="fixed top-16 left-0 right-0 h-1 bg-secondary-800 z-30">
        <div
          class="h-full bg-gradient-to-r from-primary-500 to-purple-600 transition-all duration-500"
          [style.width.%]="progressPercent()"
        ></div>
      </div>

      <!-- Steps indicator -->
      <div class="fixed top-20 left-0 right-0 bg-secondary-900/80 backdrop-blur-sm z-20 py-4">
        <div class="max-w-4xl mx-auto px-4">
          <div class="flex items-center justify-between">
            @for (step of steps; track step.number) {
              <div class="flex items-center">
                <button
                  (click)="navigateToStep(step)"
                  [disabled]="!canNavigateToStep(step.number)"
                  class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors disabled:cursor-not-allowed"
                  [class.bg-primary-600]="currentStep() >= step.number"
                  [class.text-white]="currentStep() >= step.number"
                  [class.bg-secondary-700]="currentStep() < step.number"
                  [class.text-secondary-400]="currentStep() < step.number"
                  [ngClass]="{'hover:ring-2 hover:ring-primary-500': canNavigateToStep(step.number)}"
                >
                  @if (currentStep() > step.number) {
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                    </svg>
                  } @else {
                    {{ step.number }}
                  }
                </button>
                <span
                  class="ml-2 text-sm hidden md:block"
                  [class.text-white]="currentStep() >= step.number"
                  [class.text-secondary-500]="currentStep() < step.number"
                >
                  {{ step.label }}
                </span>
                @if (step.number < steps.length) {
                  <div
                    class="w-8 md:w-16 h-0.5 mx-2"
                    [class.bg-primary-600]="currentStep() > step.number"
                    [class.bg-secondary-700]="currentStep() <= step.number"
                  ></div>
                }
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Content -->
      <main class="pt-40 pb-24">
        <div class="max-w-2xl mx-auto px-4">
          <router-outlet />
        </div>
      </main>
    </div>
  `,
})
export class OnboardingLayoutComponent {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly steps: OnboardingStep[] = [
    { path: 'company-search', label: 'Vyhledani', number: 1 },
    { path: 'company-verify', label: 'Overeni', number: 2 },
    { path: 'company-details', label: 'Detaily', number: 3 },
    { path: 'personas-generate', label: 'Generovani', number: 4 },
    { path: 'personas-select', label: 'Vyber', number: 5 },
    { path: 'platforms', label: 'Platformy', number: 6 },
    { path: 'subscription', label: 'Predplatne', number: 7 },
    { path: 'complete', label: 'Hotovo', number: 8 },
  ];

  readonly currentStep = signal(1);
  readonly highestCompletedStep = signal(0);

  readonly progressPercent = computed(
    () => (this.currentStep() / this.steps.length) * 100
  );

  constructor() {
    // Update current step based on route changes
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((event) => {
        this.updateCurrentStep(event.urlAfterRedirects);
      });

    // Initialize current step from current URL
    this.updateCurrentStep(this.router.url);

    // Load highest completed step from session storage
    const stored = sessionStorage.getItem('onboarding_highest_step');
    if (stored) {
      this.highestCompletedStep.set(parseInt(stored, 10));
    }

    // Update session storage when highest step changes
    effect(() => {
      const current = this.currentStep();
      const highest = this.highestCompletedStep();
      if (current > highest) {
        this.highestCompletedStep.set(current);
        sessionStorage.setItem('onboarding_highest_step', current.toString());
      }
    });
  }

  private updateCurrentStep(url: string): void {
    const currentPath = url.split('/').pop()?.split('?')[0];
    const step = this.steps.find((s) => s.path === currentPath);
    if (step) {
      this.currentStep.set(step.number);
    }
  }

  canNavigateToStep(stepNumber: number): boolean {
    // Can navigate to current step or any completed step
    return stepNumber <= this.highestCompletedStep() + 1;
  }

  navigateToStep(step: OnboardingStep): void {
    if (this.canNavigateToStep(step.number)) {
      this.router.navigate(['/onboarding', step.path]);
    }
  }

  skipOnboarding(): void {
    // Clean up session storage
    sessionStorage.removeItem('onboarding_company');
    sessionStorage.removeItem('onboarding_company_id');
    sessionStorage.removeItem('onboarding_platforms');
    sessionStorage.removeItem('onboarding_highest_step');
    this.router.navigate(['/app/dashboard']);
  }
}
