import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthStore } from '../../../../core/stores/auth.store';
import { PersonaStore } from '../../../../core/stores/persona.store';

interface NextStep {
  number: number;
  title: string;
  description: string;
}

@Component({
  selector: 'app-complete-step',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8 text-center">
      <!-- Success Animation -->
      <div class="flex justify-center">
        <div class="relative">
          <div class="w-24 h-24 rounded-full bg-success-600/20 flex items-center justify-center">
            <svg class="w-12 h-12 text-success-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          @if (showAnimation()) {
            <div class="absolute inset-0 rounded-full bg-success-400/20 animate-ping"></div>
          }
        </div>
      </div>

      <div>
        <h1 class="text-3xl font-bold text-white mb-2">Vse je pripraveno!</h1>
        <p class="text-secondary-400">
          Vase firma je nastavena a persony jsou pripraveny tvorit obsah.
        </p>
      </div>

      <!-- Summary Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-4">
          <div class="w-10 h-10 bg-primary-600/20 rounded-lg flex items-center justify-center mx-auto mb-2">
            <svg class="w-5 h-5 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <p class="text-white font-medium">Firma vytvorena</p>
          <p class="text-secondary-400 text-sm">S kompletni brand DNA</p>
        </div>

        <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-4">
          <div class="w-10 h-10 bg-purple-600/20 rounded-lg flex items-center justify-center mx-auto mb-2">
            <svg class="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <p class="text-white font-medium">{{ personaCountText() }}</p>
          <p class="text-secondary-400 text-sm">Pripraveny tvorit</p>
        </div>

        <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-4">
          <div class="w-10 h-10 bg-success-600/20 rounded-lg flex items-center justify-center mx-auto mb-2">
            <svg class="w-5 h-5 text-success-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p class="text-white font-medium">{{ subscriptionText() }}</p>
          <p class="text-secondary-400 text-sm">Muzete zacit</p>
        </div>
      </div>

      <!-- What's Next -->
      <div class="bg-secondary-800/50 rounded-xl border border-secondary-700 p-6 text-left">
        <h3 class="text-white font-semibold mb-4">Co bude nasledovat?</h3>
        <ul class="space-y-3">
          @for (step of nextSteps; track step.number) {
            <li class="flex items-start gap-3">
              <span class="w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center flex-shrink-0 text-white text-xs font-bold">
                {{ step.number }}
              </span>
              <div>
                <p class="text-white font-medium">{{ step.title }}</p>
                <p class="text-secondary-400 text-sm">{{ step.description }}</p>
              </div>
            </li>
          }
        </ul>
      </div>

      <!-- CTA -->
      <button
        (click)="goToDashboard()"
        class="w-full px-6 py-4 bg-primary-600 hover:bg-primary-500 text-white font-medium rounded-xl transition-colors text-lg flex items-center justify-center gap-2"
      >
        <span>Prejit na Dashboard</span>
        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
        </svg>
      </button>

      <!-- Additional Help -->
      <p class="text-secondary-500 text-sm">
        Potrebujete pomoc? Navstivte nasi
        <a href="/help" class="text-primary-400 hover:text-primary-300 underline">napovedu</a>
        nebo nas
        <a href="/contact" class="text-primary-400 hover:text-primary-300 underline">kontaktujte</a>.
      </p>
    </div>
  `,
})
export class CompleteStepComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly authStore = inject(AuthStore);
  private readonly personaStore = inject(PersonaStore);

  readonly showAnimation = signal(true);

  readonly nextSteps: NextStep[] = [
    {
      number: 1,
      title: 'AI vygeneruje temata',
      description: 'Na zaklade vaseho odvetvi a person',
    },
    {
      number: 2,
      title: 'Schvalite temata',
      description: 'Nebo pozadate o nova',
    },
    {
      number: 3,
      title: 'AI vytvori obsah',
      description: 'Blog posty a social posty automaticky',
    },
  ];

  readonly personaCountText = computed(() => {
    const count = this.personaStore.selectedPersonas().length;
    if (count === 0) return 'Persony aktivni';
    if (count === 1) return '1 persona aktivni';
    if (count >= 2 && count <= 4) return `${count} persony aktivni`;
    return `${count} person aktivnich`;
  });

  readonly subscriptionText = computed(() => {
    const plan = this.authStore.subscriptionPlan();
    switch (plan) {
      case 'trial':
        return 'Trial aktivni';
      case 'basic':
        return 'Basic aktivni';
      case 'pro':
        return 'Pro aktivni';
      case 'ultimate':
        return 'Ultimate aktivni';
      default:
        return 'Predplatne aktivni';
    }
  });

  ngOnInit(): void {
    // Clear onboarding session data
    this.clearOnboardingData();

    // Stop the ping animation after a few seconds
    setTimeout(() => {
      this.showAnimation.set(false);
    }, 3000);
  }

  private clearOnboardingData(): void {
    sessionStorage.removeItem('onboarding_company');
    sessionStorage.removeItem('onboarding_company_id');
    sessionStorage.removeItem('onboarding_platforms');
  }

  goToDashboard(): void {
    this.router.navigate(['/app/dashboard']);
  }
}
