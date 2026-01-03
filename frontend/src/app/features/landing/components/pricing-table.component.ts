import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

interface PricingPlan {
  name: string;
  description: string;
  monthlyPrice: string;
  annualPrice: string;
  period: string;
  features: string[];
  isRecommended?: boolean;
  buttonText: string;
}

interface Addon {
  name: string;
  price: string;
  priceColor: string;
  icon: string;
  iconBg: string;
  iconColor: string;
}

@Component({
  selector: 'app-landing-pricing',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="pricing" class="py-32 relative">
      <div class="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900/50 to-slate-950 pointer-events-none"></div>

      <div class="max-w-7xl mx-auto px-6 relative z-10">
        <!-- Section Header -->
        <div class="text-center mb-16">
          <span class="section-label justify-center">Ceník služeb</span>
          <h2 class="text-4xl md:text-5xl font-bold text-white mt-4 mb-6">Transparentní plány pro každou fázi růstu.</h2>
          <p class="text-slate-400 text-lg max-w-2xl mx-auto">Žádné skryté poplatky. Měníte plán kdykoliv. 14 dní zdarma na vyzkoušení.</p>

          <!-- Billing Toggle -->
          <div class="flex items-center justify-center gap-4 mt-8">
            <span class="text-sm font-medium text-slate-400">Měsíčně</span>
            <button
              class="relative w-14 h-8 bg-slate-800 rounded-full cursor-pointer border border-slate-700 p-1 transition-colors hover:border-brand-blue group"
              (click)="toggleBilling()"
            >
              <div
                class="toggle-knob w-6 h-6 bg-white rounded-full shadow-md transform transition-transform"
                [class.translate-x-6]="isAnnual()"
              ></div>
            </button>
            <span class="text-sm font-bold text-white">
              Ročně <span class="text-brand-green text-xs ml-1 px-2 py-0.5 bg-brand-green/10 rounded-full">-17%</span>
            </span>
          </div>
        </div>

        <!-- Pricing Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
          @for (plan of plans; track plan.name) {
            @if (plan.isRecommended) {
              <!-- Pro - Recommended -->
              <div class="gradient-border-wrap transform md:-translate-y-4 shadow-2xl shadow-brand-blue/20 interactive-target">
                <div class="bg-slate-900 rounded-[1.4rem] p-8 h-full flex flex-col relative overflow-hidden">
                  <div class="absolute top-0 right-0 bg-brand-blue text-white text-[10px] font-bold px-4 py-1.5 rounded-bl-xl uppercase tracking-wider">Doporuceno</div>

                  <div class="mb-6">
                    <h3 class="text-2xl font-bold text-white mb-2">{{ plan.name }}</h3>
                    <p class="text-sm text-slate-400">{{ plan.description }}</p>
                  </div>
                  <div class="mb-8">
                    <span class="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-violet to-brand-blue">
                      {{ getPrice(plan) }}
                    </span>
                    <span class="text-slate-500 text-sm">{{ plan.period }}</span>
                  </div>
                  <ul class="check-list text-sm text-white space-y-3 mb-8 flex-1">
                    @for (feature of plan.features; track feature) {
                      <li>
                        <svg class="check-icon text-brand-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                        </svg>
                        <span [innerHTML]="feature"></span>
                      </li>
                    }
                  </ul>
                  <button class="btn-gradient w-full py-3.5 rounded-xl text-white font-bold transition-all">{{ plan.buttonText }}</button>
                </div>
              </div>
            } @else {
              <!-- Standard Card -->
              <div class="glass-card p-8 rounded-3xl flex flex-col interactive-target">
                <div class="mb-6">
                  <h3 class="text-2xl font-bold text-white mb-2">{{ plan.name }}</h3>
                  <p class="text-sm text-slate-500">{{ plan.description }}</p>
                </div>
                <div class="mb-8">
                  <span class="text-4xl font-extrabold text-white">{{ getPrice(plan) }}</span>
                  <span class="text-slate-500 text-sm">{{ plan.period }}</span>
                </div>
                <ul class="check-list text-sm text-slate-300 space-y-3 mb-8 flex-1">
                  @for (feature of plan.features; track feature) {
                    <li [class.text-slate-600]="feature.includes('Bez vizualu')">
                      <svg
                        class="check-icon"
                        [class.text-slate-600]="feature.includes('Bez vizualu')"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        @if (feature.includes('Bez vizualu')) {
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                        } @else {
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                        }
                      </svg>
                      <span [innerHTML]="feature"></span>
                    </li>
                  }
                </ul>
                <button class="w-full py-3.5 rounded-xl border border-slate-600 text-slate-300 hover:border-brand-blue hover:text-white transition-all font-semibold">
                  {{ plan.buttonText }}
                </button>
              </div>
            }
          }
        </div>

        <!-- Add-ons -->
        <div class="mt-20">
          <div class="text-center mb-10">
            <h3 class="text-2xl font-bold text-white">Doplňkové služby</h3>
            <p class="text-slate-400">Škálujte dle potřeby. Přidejte kdykoliv.</p>
          </div>
          <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            @for (addon of addons; track addon.name) {
              <div class="glass-panel p-4 rounded-xl flex flex-col items-center text-center hover:bg-slate-800/50 transition-colors cursor-pointer group interactive-target">
                <div
                  class="w-12 h-12 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform"
                  [ngClass]="addon.iconBg"
                >
                  <span [innerHTML]="getSafeIcon(addon.icon)" class="w-6 h-6" [ngClass]="addon.iconColor"></span>
                </div>
                <div class="text-sm font-bold text-white mb-1">{{ addon.name }}</div>
                <div class="text-xs font-mono" [ngClass]="addon.priceColor">{{ addon.price }}</div>
              </div>
            }
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    :host { display: block; }

    .section-label {
      font-family: 'IBM Plex Mono', monospace;
      text-transform: uppercase;
      letter-spacing: 0.25em;
      font-size: 0.7rem;
      font-weight: 600;
      color: #60a5fa;
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .section-label::before {
      content: '';
      width: 2.5rem;
      height: 1px;
      background: linear-gradient(90deg, #60a5fa, transparent);
    }

    .section-label::after {
      content: '';
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(96, 165, 250, 0.125), transparent);
    }

    .glass-card {
      background: linear-gradient(145deg, rgba(30, 41, 59, 0.4) 0%, rgba(15, 23, 42, 0.6) 100%);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(148, 163, 184, 0.08);
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
    }

    .glass-card:hover {
      border-color: rgba(59, 130, 246, 0.4);
      box-shadow: 0 20px 60px -15px rgba(59, 130, 246, 0.2), 0 0 0 1px rgba(59, 130, 246, 0.1);
      transform: translateY(-6px);
    }

    .gradient-border-wrap {
      position: relative;
      background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 35%, #06b6d4 65%, #10b981 100%);
      padding: 2px;
      border-radius: 1.5rem;
    }

    .check-list li {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .check-icon {
      width: 1.25rem;
      height: 1.25rem;
      flex-shrink: 0;
    }

    .btn-gradient {
      background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 35%, #06b6d4 65%, #10b981 100%);
      background-size: 200% 200%;
      transition: all 0.4s ease;
    }

    .btn-gradient:hover {
      background-position: 100% 50%;
      transform: translateY(-2px);
      box-shadow: 0 10px 40px -10px rgba(139, 92, 246, 0.5);
    }

    .glass-panel {
      background: rgba(15, 23, 42, 0.4);
      border: 1px solid rgba(148, 163, 184, 0.1);
      backdrop-filter: blur(10px);
    }
  `]
})
export class LandingPricingComponent {
  constructor(private sanitizer: DomSanitizer) {}

  /** Signal for annual billing toggle state */
  isAnnual = signal(false);

  /** Toggle between monthly and annual billing */
  toggleBilling(): void {
    this.isAnnual.update(annual => !annual);
  }

  /** Get price based on billing period */
  getPrice(plan: PricingPlan): string {
    return this.isAnnual() ? plan.annualPrice : plan.monthlyPrice;
  }

  /** Sanitize HTML for safe icon rendering */
  getSafeIcon(icon: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(icon);
  }

  plans: PricingPlan[] = [
    {
      name: 'Trial',
      description: 'Vyzkoušejte bez závazku.',
      monthlyPrice: 'Zdarma',
      annualPrice: 'Zdarma',
      period: '/ 14 dní',
      features: ['1 Organizace', '2 Persóny', '2 Platformy', '8 Příspěvků', 'Bez vizuálu'],
      buttonText: 'Vyzkoušet zdarma'
    },
    {
      name: 'Basic',
      description: 'Pro začínající podnikatele.',
      monthlyPrice: '990 Kč',
      annualPrice: '825 Kč',
      period: '/ měs.',
      features: ['1 Organizace', '2 Persóny', '3 Platformy', '12 Příspěvků / měs.', '512 MB Archiv', 'Bez vizuálu'],
      buttonText: 'Vybrat Basic'
    },
    {
      name: 'Pro',
      description: 'Kompletní sada pro firmy.',
      monthlyPrice: '2 490 Kč',
      annualPrice: '2 075 Kč',
      period: '/ měs.',
      features: ['1 Organizace', '4 Persóny', '6 Platforem', '24 Příspěvků / měs.', '2 Supervisoři', '<strong>AI Vizuály</strong>', '3 GB Archiv'],
      isRecommended: true,
      buttonText: 'Vybrat Pro'
    },
    {
      name: 'Enterprise',
      description: 'Maximální výkon a podpora.',
      monthlyPrice: '7 490 Kč',
      annualPrice: '6 240 Kč',
      period: '/ měs.',
      features: ['3 Organizace', '6 Persón', 'Všechny platformy', '48 Příspěvků / měs.', '<strong>AI Video (Veo 3)</strong>', '3 Jazyky', 'Prioritní podpora'],
      buttonText: 'Kontaktovat'
    }
  ];

  addons: Addon[] = [
    {
      name: 'Extra Supervisor',
      price: '299 Kč/měs',
      priceColor: 'text-cyan-400',
      iconBg: 'bg-cyan-500/20',
      iconColor: 'text-cyan-400',
      icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" /></svg>'
    },
    {
      name: 'Extra Persona',
      price: '199 Kč/měs',
      priceColor: 'text-pink-400',
      iconBg: 'bg-pink-500/20',
      iconColor: 'text-pink-400',
      icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M15.182 15.182a4.5 4.5 0 0 1-6.364 0M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75Zm-.375 0h.008v.015h-.008V9.75Zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75Zm-.375 0h.008v.015h-.008V9.75Z" /></svg>'
    },
    {
      name: 'Extra Jazyk',
      price: '499 Kč/měs',
      priceColor: 'text-amber-400',
      iconBg: 'bg-amber-500/20',
      iconColor: 'text-amber-400',
      icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="m10.5 21 5.25-11.25L21 21m-9-3h7.5M3 5.621a48.474 48.474 0 0 1 6-.371m0 0c1.12 0 2.233.038 3.334.114M9 5.25V3m3.334 2.364C11.176 10.658 7.69 15.08 3 17.502m9.334-12.138c.896.061 1.785.147 2.666.257m-4.589 8.495a18.023 18.023 0 0 1-3.827-5.802" /></svg>'
    },
    {
      name: 'Extra Vizuál',
      price: '99 Kč',
      priceColor: 'text-green-400',
      iconBg: 'bg-green-500/20',
      iconColor: 'text-green-400',
      icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" /></svg>'
    },
    {
      name: 'Extra Platforma',
      price: '199 Kč/měs',
      priceColor: 'text-yellow-400',
      iconBg: 'bg-yellow-500/20',
      iconColor: 'text-yellow-400',
      icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" /></svg>'
    },
    {
      name: 'Extra Marketer',
      price: '599 Kč/měs',
      priceColor: 'text-purple-400',
      iconBg: 'bg-purple-500/20',
      iconColor: 'text-purple-400',
      icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" /></svg>'
    },
    {
      name: '1GB Storage',
      price: '49 Kč/měs',
      priceColor: 'text-slate-400',
      iconBg: 'bg-slate-500/20',
      iconColor: 'text-slate-400',
      icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" /></svg>'
    },
    {
      name: 'Regenerace',
      price: '149 Kč',
      priceColor: 'text-teal-400',
      iconBg: 'bg-teal-500/20',
      iconColor: 'text-teal-400',
      icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" /></svg>'
    }
  ];
}
