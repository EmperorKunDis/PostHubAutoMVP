import { ChangeDetectionStrategy, Component, input, computed, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type PricingCardVariant = 'default' | 'featured' | 'enterprise';
export type PricingCardAccentColor = 'violet' | 'blue' | 'cyan' | 'green' | 'orange' | 'pink';
export type BillingPeriod = 'monthly' | 'yearly';

export interface PricingFeature {
  text: string;
  included: boolean;
  tooltip?: string;
}

@Component({
  selector: 'ph-pricing-card',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [ngClass]="cardClasses()">
      @if (variant() === 'featured') {
        <div class="absolute -top-px left-0 right-0 h-1 bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-500 rounded-t-2xl"></div>
      }

      @if (badge()) {
        <div class="absolute top-4 right-4">
          <span [ngClass]="badgeClasses()">{{ badge() }}</span>
        </div>
      }

      <div class="mb-6">
        <h3 class="text-xl font-bold text-white mb-1">{{ planName() }}</h3>
        @if (description()) {
          <p class="text-sm text-slate-400">{{ description() }}</p>
        }
      </div>

      <div class="mb-6">
        <div class="flex items-baseline gap-1">
          @if (originalPrice() && originalPrice() !== price()) {
            <span class="text-lg text-slate-500 line-through mr-2">{{ currencySymbol() }}{{ originalPrice() }}</span>
          }
          <span class="text-4xl font-bold text-white">{{ currencySymbol() }}{{ price() }}</span>
          @if (billingPeriod() === 'monthly') {
            <span class="text-slate-400">/mo</span>
          } @else {
            <span class="text-slate-400">/yr</span>
          }
        </div>
        @if (billingNote()) {
          <p class="text-xs text-slate-500 mt-1">{{ billingNote() }}</p>
        }
      </div>

      <div class="mb-6">
        <ul class="space-y-3">
          @for (feature of features(); track feature.text) {
            <li class="flex items-start gap-3">
              @if (feature.included) {
                <svg class="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                </svg>
              } @else {
                <svg class="w-5 h-5 text-slate-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              }
              <span [class]="feature.included ? 'text-slate-300' : 'text-slate-500'">{{ feature.text }}</span>
              @if (feature.tooltip) {
                <button
                  type="button"
                  class="text-slate-500 hover:text-slate-400 transition-colors"
                  [title]="feature.tooltip"
                >
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                </button>
              }
            </li>
          }
        </ul>
      </div>

      <div class="mt-auto">
        <button
          type="button"
          [ngClass]="buttonClasses()"
          [disabled]="disabled()"
          (click)="onSelect()"
        >
          @if (isCurrentPlan()) {
            <span>Current Plan</span>
          } @else {
            <span>{{ buttonText() }}</span>
          }
        </button>
      </div>

      @if (additionalInfo()) {
        <p class="text-xs text-center text-slate-500 mt-4">{{ additionalInfo() }}</p>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }

    .ph-pricing-card-base {
      background: linear-gradient(145deg, rgba(30, 41, 59, 0.5) 0%, rgba(15, 23, 42, 0.7) 100%);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(148, 163, 184, 0.08);
      position: relative;
      overflow: hidden;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      display: flex;
      flex-direction: column;
    }

    .ph-pricing-card-base:hover {
      border-color: rgba(148, 163, 184, 0.15);
      transform: translateY(-4px);
    }

    .variant-featured {
      border-color: rgba(59, 130, 246, 0.3);
      box-shadow: 0 0 40px rgba(59, 130, 246, 0.1);
    }

    .variant-featured:hover {
      border-color: rgba(59, 130, 246, 0.5);
      box-shadow: 0 0 60px rgba(59, 130, 246, 0.2);
    }

    .variant-enterprise {
      background: linear-gradient(145deg, rgba(139, 92, 246, 0.1) 0%, rgba(15, 23, 42, 0.7) 100%);
    }

    .btn-primary {
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
      transition: all 0.3s ease;
    }

    .btn-primary:hover:not(:disabled) {
      background: linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%);
      box-shadow: 0 10px 30px -10px rgba(59, 130, 246, 0.5);
    }

    .btn-secondary {
      background: rgba(148, 163, 184, 0.1);
      border: 1px solid rgba(148, 163, 184, 0.2);
      transition: all 0.3s ease;
    }

    .btn-secondary:hover:not(:disabled) {
      background: rgba(148, 163, 184, 0.2);
      border-color: rgba(148, 163, 184, 0.3);
    }

    .btn-enterprise {
      background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
      transition: all 0.3s ease;
    }

    .btn-enterprise:hover:not(:disabled) {
      background: linear-gradient(135deg, #a78bfa 0%, #8b5cf6 100%);
      box-shadow: 0 10px 30px -10px rgba(139, 92, 246, 0.5);
    }
  `],
})
export class PhPricingCardComponent {
  planName = input.required<string>();
  price = input.required<number | string>();
  originalPrice = input<number | string>();
  accentColor = input<PricingCardAccentColor>('blue');
  description = input<string>('');
  billingPeriod = input<BillingPeriod>('monthly');
  billingNote = input<string>('');
  currencySymbol = input<string>('$');
  features = input<PricingFeature[]>([]);
  variant = input<PricingCardVariant>('default');
  badge = input<string>('');
  buttonText = input<string>('Get Started');
  additionalInfo = input<string>('');
  isCurrentPlan = input(false);
  disabled = input(false);

  selectPlan = output<void>();

  cardClasses = computed(() => {
    const base = 'ph-pricing-card-base p-6 rounded-2xl';
    const variants: Record<PricingCardVariant, string> = {
      default: '',
      featured: 'variant-featured',
      enterprise: 'variant-enterprise',
    };
    return `${base} ${variants[this.variant()]}`;
  });

  buttonClasses = computed(() => {
    const base = 'w-full py-3 px-4 rounded-xl font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed';
    if (this.isCurrentPlan()) {
      return `${base} btn-secondary cursor-default`;
    }
    const variants: Record<PricingCardVariant, string> = {
      default: 'btn-secondary',
      featured: 'btn-primary',
      enterprise: 'btn-enterprise',
    };
    return `${base} ${variants[this.variant()]}`;
  });

  badgeClasses = computed(() => {
    const variants: Record<PricingCardVariant, string> = {
      default: 'bg-slate-700 text-slate-300',
      featured: 'bg-blue-500/20 text-blue-400',
      enterprise: 'bg-violet-500/20 text-violet-400',
    };
    return `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[this.variant()]}`;
  });

  onSelect(): void {
    if (!this.disabled() && !this.isCurrentPlan()) {
      this.selectPlan.emit();
    }
  }
}
