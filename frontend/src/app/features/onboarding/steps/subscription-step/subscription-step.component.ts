import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { BillingService } from '../../../../data/services/billing.service';
import { SUBSCRIPTION_TIERS, SubscriptionTier, SubscriptionPlan } from '../../../../core/models';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';

type BillingPeriod = 'monthly' | 'yearly';

@Component({
  selector: 'app-subscription-step',
  standalone: true,
  imports: [CommonModule, LoadingSpinnerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8">
      <div class="text-center">
        <h1 class="text-3xl font-bold text-white mb-2">Vyberte predplatne</h1>
        <p class="text-secondary-400">
          Zacnete s Trial verzi zdarma nebo vyberte plan podle vasich potreb.
        </p>
      </div>

      <!-- Billing Toggle -->
      <div class="flex items-center justify-center gap-4">
        <span
          class="text-sm"
          [class.text-white]="billingPeriod() === 'monthly'"
          [class.text-secondary-400]="billingPeriod() !== 'monthly'"
        >
          Mesicne
        </span>
        <button
          (click)="toggleBillingPeriod()"
          class="relative w-14 h-7 rounded-full transition-colors"
          [class.bg-primary-600]="billingPeriod() === 'yearly'"
          [class.bg-secondary-700]="billingPeriod() !== 'yearly'"
          role="switch"
          [attr.aria-checked]="billingPeriod() === 'yearly'"
          aria-label="Prepnout na rocni fakturaci"
        >
          <span
            class="absolute top-1 w-5 h-5 bg-white rounded-full transition-transform"
            [class.translate-x-8]="billingPeriod() === 'yearly'"
            [class.translate-x-1]="billingPeriod() !== 'yearly'"
          ></span>
        </button>
        <span
          class="text-sm flex items-center gap-1"
          [class.text-white]="billingPeriod() === 'yearly'"
          [class.text-secondary-400]="billingPeriod() !== 'yearly'"
        >
          Rocne
          <span class="px-1.5 py-0.5 bg-success-600/20 text-success-400 text-xs rounded">-17%</span>
        </span>
      </div>

      <!-- Payment Cancelled Warning -->
      @if (paymentCancelled()) {
        <div class="bg-warning-500/10 border border-warning-500/30 rounded-xl p-4">
          <div class="flex items-center gap-3">
            <svg class="w-5 h-5 text-warning-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p class="text-warning-400 text-sm">
              Platba byla zrusena. Muzete vybrat jiny plan nebo zkusit znovu.
            </p>
          </div>
        </div>
      }

      <!-- Plans Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        @for (tier of tiers; track tier.id) {
          <button
            (click)="selectPlan(tier)"
            class="relative bg-secondary-800 rounded-xl border-2 p-6 text-left transition-all hover:border-secondary-600"
            [class.border-primary-500]="selectedPlan() === tier.id"
            [class.ring-2]="selectedPlan() === tier.id"
            [class.ring-primary-500]="selectedPlan() === tier.id"
            [class.border-secondary-700]="selectedPlan() !== tier.id"
          >
            @if (tier.id === 'pro') {
              <div class="absolute -top-3 left-1/2 -translate-x-1/2">
                <span class="px-3 py-1 bg-primary-600 text-white text-xs font-medium rounded-full">
                  Nejpopularnejsi
                </span>
              </div>
            }

            <div class="flex items-start justify-between mb-4">
              <div>
                <h3 class="text-white font-bold text-lg">{{ tier.name }}</h3>
                <p class="text-secondary-400 text-sm">
                  {{ getTierDescription(tier.id) }}
                </p>
              </div>
              @if (selectedPlan() === tier.id) {
                <div class="w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center">
                  <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                  </svg>
                </div>
              }
            </div>

            <div class="mb-4">
              <span class="text-3xl font-bold text-white">
                {{ getPrice(tier) }}
              </span>
              @if (tier.priceMonthly > 0) {
                <span class="text-secondary-400 text-sm">
                  {{ tier.currency }}/{{ billingPeriod() === 'monthly' ? 'mesic' : 'rok' }}
                </span>
              }
            </div>

            <ul class="space-y-2">
              @for (feature of tier.features; track feature) {
                <li class="flex items-center gap-2 text-secondary-300 text-sm">
                  <svg class="w-4 h-4 text-success-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                  </svg>
                  {{ feature }}
                </li>
              }
            </ul>
          </button>
        }
      </div>

      <!-- Error -->
      @if (error()) {
        <div class="bg-danger-500/20 border border-danger-500/50 rounded-xl p-4">
          <div class="flex items-start gap-3">
            <svg class="w-5 h-5 text-danger-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div class="flex-1">
              <p class="text-danger-400 font-medium">Chyba platby</p>
              <p class="text-danger-400/80 text-sm mt-1">{{ error() }}</p>
              <button
                (click)="retryPayment()"
                class="mt-3 text-sm text-danger-400 hover:text-danger-300 font-medium"
              >
                Zkusit znovu
              </button>
            </div>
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
          (click)="continue()"
          [disabled]="!selectedPlan() || loading()"
          class="flex-1 px-6 py-3 bg-primary-600 hover:bg-primary-500 text-white font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          @if (loading()) {
            <app-loading-spinner size="sm" [inline]="true" />
          }
          {{ buttonText() }}
        </button>
      </div>

      <!-- Security Notice -->
      <div class="text-center">
        <p class="text-secondary-500 text-xs flex items-center justify-center gap-2">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          Zabezpecena platba pres Stripe
        </p>
      </div>
    </div>
  `,
})
export class SubscriptionStepComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly billingService = inject(BillingService);

  readonly tiers = SUBSCRIPTION_TIERS;
  readonly selectedPlan = signal<SubscriptionPlan | null>('trial');
  readonly billingPeriod = signal<BillingPeriod>('monthly');
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly paymentCancelled = signal(false);

  readonly buttonText = computed(() => {
    const plan = this.selectedPlan();
    if (plan === 'trial') return 'Zacit Trial';
    if (this.loading()) return 'Nacitam...';
    return 'Pokracovat k platbe';
  });

  ngOnInit(): void {
    // Check for payment cancellation from Stripe redirect
    const cancelled = this.route.snapshot.queryParamMap.get('cancelled');
    if (cancelled === 'true') {
      this.paymentCancelled.set(true);
    }
  }

  toggleBillingPeriod(): void {
    this.billingPeriod.set(
      this.billingPeriod() === 'monthly' ? 'yearly' : 'monthly'
    );
  }

  selectPlan(tier: SubscriptionTier): void {
    this.selectedPlan.set(tier.id);
    this.error.set(null);
    this.paymentCancelled.set(false);
  }

  getTierDescription(tierId: SubscriptionPlan): string {
    const descriptions: Record<SubscriptionPlan, string> = {
      trial: '14 dni zdarma',
      basic: 'Pro male projekty',
      pro: 'Pro narocnejsi projekty',
      ultimate: 'Pro velke firmy',
    };
    return descriptions[tierId] || '';
  }

  getPrice(tier: SubscriptionTier): string {
    if (tier.priceMonthly === 0) return 'Zdarma';
    const price =
      this.billingPeriod() === 'monthly'
        ? tier.priceMonthly
        : tier.priceYearly;
    return price.toLocaleString('cs-CZ');
  }

  goBack(): void {
    this.router.navigate(['/onboarding/platforms']);
  }

  retryPayment(): void {
    this.error.set(null);
    this.continue();
  }

  async continue(): Promise<void> {
    const plan = this.selectedPlan();
    if (!plan) return;

    if (plan === 'trial') {
      this.router.navigate(['/onboarding/complete']);
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    try {
      const response = await this.billingService
        .createCheckoutSession({
          plan,
          billingPeriod: this.billingPeriod(),
          successUrl: `${window.location.origin}/onboarding/complete`,
          cancelUrl: `${window.location.origin}/onboarding/subscription?cancelled=true`,
        })
        .toPromise();

      if (response?.status === 'success' && response.data.url) {
        // Redirect to Stripe Checkout
        window.location.href = response.data.url;
      } else {
        throw new Error('Neplatna odpoved serveru');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Neznama chyba';
      this.error.set(`Nepodarilo se vytvorit platebni relaci: ${errorMessage}. Zkuste to prosim znovu.`);
    } finally {
      this.loading.set(false);
    }
  }
}
