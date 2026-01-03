import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BillingService } from '../../../data/services/billing.service';
import { SUBSCRIPTION_TIERS, SubscriptionTier, UsageStats, PaymentMethod } from '../../../core/models';
import { PhModalComponent } from '../../../shared/components/ui/ph-modal/ph-modal.component';
import { PhAlertComponent } from '../../../shared/components/ui/ph-alert/ph-alert.component';
import { PhToastService } from '../../../shared/components/ui/ph-toast/ph-toast.component';
import { firstValueFrom } from 'rxjs';

type InvoiceStatus = 'paid' | 'open' | 'void' | 'uncollectible';

interface LocalInvoice {
  id: string;
  date: string;
  number: string;
  amount: number;
  status: InvoiceStatus;
  pdfUrl: string;
}

@Component({
  selector: 'app-billing-settings',
  standalone: true,
  imports: [CommonModule, PhModalComponent, PhAlertComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Error Alert -->
      @if (error()) {
        <ph-alert type="error" [title]="'Chyba'">
          <div class="flex items-center justify-between">
            <span>{{ error() }}</span>
            <button
              type="button"
              class="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg transition-colors"
              (click)="retryLoad()"
            >
              Zkusit znovu
            </button>
          </div>
        </ph-alert>
      }

      @if (loading()) {
        <!-- Loading State -->
        <div class="space-y-6">
          <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6 animate-pulse">
            <div class="h-6 w-32 bg-secondary-700 rounded mb-6"></div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
              @for (_ of [1,2,3]; track $index) {
                <div class="bg-secondary-700/50 rounded-lg p-4">
                  <div class="h-4 w-16 bg-secondary-600 rounded mb-2"></div>
                  <div class="h-8 w-24 bg-secondary-600 rounded"></div>
                </div>
              }
            </div>
          </div>
        </div>
      } @else {
        <!-- Current Plan -->
        <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <h2 class="text-lg font-semibold text-white">Aktualni plan</h2>
            @if (currentTier()) {
              <span class="px-3 py-1 rounded-full text-sm font-medium w-fit" [ngClass]="getTierClasses(currentTier()!)">
                {{ currentTier()!.name }}
              </span>
            }
          </div>

          @if (currentTier(); as tier) {
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div class="bg-secondary-700/50 rounded-lg p-4">
                <p class="text-secondary-400 text-sm mb-1">Cena</p>
                <p class="text-2xl font-bold text-white">
                  {{ tier.priceMonthly | number }} Kc
                  <span class="text-secondary-400 text-sm font-normal">/mesic</span>
                </p>
              </div>
              <div class="bg-secondary-700/50 rounded-lg p-4">
                <p class="text-secondary-400 text-sm mb-1">Firmy</p>
                <p class="text-2xl font-bold text-white">
                  {{ tier.maxCompanies === 999 ? 'Neomezene' : tier.maxCompanies }}
                </p>
              </div>
              <div class="bg-secondary-700/50 rounded-lg p-4">
                <p class="text-secondary-400 text-sm mb-1">Postu/mesic</p>
                <p class="text-2xl font-bold text-white">
                  {{ tier.postsPerMonth === null ? 'Neomezene' : (tier.postsPerMonth | number) }}
                </p>
              </div>
            </div>

            <div class="flex flex-wrap gap-2 mb-6">
              @for (feature of tier.features; track feature) {
                <span class="px-3 py-1 bg-secondary-700 text-secondary-300 text-sm rounded-full">
                  {{ feature }}
                </span>
              }
            </div>
          }

          <div class="flex flex-wrap gap-3">
            <button
              type="button"
              (click)="openCustomerPortal()"
              [disabled]="portalLoading()"
              class="px-4 py-2 bg-secondary-700 hover:bg-secondary-600 disabled:opacity-50 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
            >
              @if (portalLoading()) {
                <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              }
              Spravovat predplatne
            </button>
            <button
              type="button"
              (click)="showPlans.set(true)"
              class="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
            >
              Zmenit plan
            </button>
          </div>
        </div>

        <!-- Usage Stats -->
        @if (usage()) {
          <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
            <h2 class="text-lg font-semibold text-white mb-6">Vyuziti za tento mesic</h2>

            <div class="space-y-6">
              <!-- Companies -->
              <div>
                <div class="flex justify-between text-sm mb-2">
                  <span class="text-secondary-400">Firmy</span>
                  <span class="text-white">
                    {{ usage()!.companiesUsed }} / {{ usage()!.companiesLimit }}
                  </span>
                </div>
                <div class="h-2 bg-secondary-700 rounded-full overflow-hidden">
                  <div
                    class="h-full rounded-full transition-all duration-500"
                    [ngClass]="getUsageBarClass(usage()!.companiesUsed, usage()!.companiesLimit)"
                    [style.width.%]="getUsagePercent(usage()!.companiesUsed, usage()!.companiesLimit)"
                  ></div>
                </div>
              </div>

              <!-- Posts -->
              @if (usage()!.postsLimit !== null) {
                <div>
                  <div class="flex justify-between text-sm mb-2">
                    <span class="text-secondary-400">Posty tento mesic</span>
                    <span class="text-white">
                      {{ usage()!.postsThisMonth | number }} / {{ usage()!.postsLimit | number }}
                    </span>
                  </div>
                  <div class="h-2 bg-secondary-700 rounded-full overflow-hidden">
                    <div
                      class="h-full rounded-full transition-all duration-500"
                      [ngClass]="getUsageBarClass(usage()!.postsThisMonth, usage()!.postsLimit!)"
                      [style.width.%]="getUsagePercent(usage()!.postsThisMonth, usage()!.postsLimit!)"
                    ></div>
                  </div>
                  @if (getUsagePercent(usage()!.postsThisMonth, usage()!.postsLimit!) >= 80) {
                    <p class="mt-2 text-sm text-warning-400">
                      Blizite se k limitu. Zvazujte upgrade planu.
                    </p>
                  }
                </div>
              }

              <!-- Personas -->
              <div>
                <div class="flex justify-between text-sm mb-2">
                  <span class="text-secondary-400">Persony</span>
                  <span class="text-white">
                    {{ usage()!.personasTotal | number }} / {{ usage()!.personasLimit | number }}
                  </span>
                </div>
                <div class="h-2 bg-secondary-700 rounded-full overflow-hidden">
                  <div
                    class="h-full rounded-full transition-all duration-500"
                    [ngClass]="getUsageBarClass(usage()!.personasTotal, usage()!.personasLimit)"
                    [style.width.%]="getUsagePercent(usage()!.personasTotal, usage()!.personasLimit)"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        }

        <!-- Payment Methods -->
        <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-lg font-semibold text-white">Platebni metody</h2>
            <button
              type="button"
              (click)="addPaymentMethod()"
              class="text-primary-400 hover:text-primary-300 text-sm font-medium transition-colors"
            >
              + Pridat kartu
            </button>
          </div>

          @if (paymentMethods().length === 0) {
            <p class="text-secondary-400 text-center py-8">Zatim nemáte zadne platebni metody</p>
          } @else {
            <div class="space-y-3">
              @for (method of paymentMethods(); track method.id) {
                <div class="flex items-center justify-between p-4 bg-secondary-700/50 rounded-lg">
                  <div class="flex items-center gap-4">
                    <div class="w-12 h-8 bg-secondary-600 rounded flex items-center justify-center">
                      @switch (method.card.brand) {
                        @case ('visa') {
                          <span class="text-blue-400 font-bold text-xs">VISA</span>
                        }
                        @case ('mastercard') {
                          <span class="text-orange-400 font-bold text-xs">MC</span>
                        }
                        @default {
                          <span class="text-secondary-400 text-xs">{{ method.card.brand }}</span>
                        }
                      }
                    </div>
                    <div>
                      <p class="text-white font-medium">**** **** **** {{ method.card.last4 }}</p>
                      <p class="text-secondary-400 text-sm">
                        Vyprsi {{ method.card.expMonth }}/{{ method.card.expYear }}
                      </p>
                    </div>
                  </div>
                  <div class="flex items-center gap-3">
                    @if (method.isDefault) {
                      <span class="px-2 py-1 bg-primary-600/20 text-primary-400 text-xs rounded-full">
                        Vychozi
                      </span>
                    }
                    <button
                      type="button"
                      (click)="removePaymentMethod(method)"
                      class="text-secondary-400 hover:text-danger-400 transition-colors"
                    >
                      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              }
            </div>
          }
        </div>

        <!-- Invoices -->
        <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
          <h2 class="text-lg font-semibold text-white mb-6">Historie faktur</h2>

          @if (invoices().length === 0) {
            <p class="text-secondary-400 text-center py-8">Zatim nemate zadne faktury</p>
          } @else {
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead>
                  <tr class="text-secondary-400 text-sm border-b border-secondary-700">
                    <th class="text-left py-3 px-4">Datum</th>
                    <th class="text-left py-3 px-4">Cislo</th>
                    <th class="text-left py-3 px-4">Castka</th>
                    <th class="text-left py-3 px-4">Status</th>
                    <th class="text-right py-3 px-4">Akce</th>
                  </tr>
                </thead>
                <tbody>
                  @for (invoice of invoices(); track invoice.id) {
                    <tr class="border-b border-secondary-700/50 hover:bg-secondary-700/30 transition-colors">
                      <td class="py-3 px-4 text-white">{{ formatDate(invoice.date) }}</td>
                      <td class="py-3 px-4 text-secondary-300">{{ invoice.number }}</td>
                      <td class="py-3 px-4 text-white">{{ invoice.amount | number }} Kc</td>
                      <td class="py-3 px-4">
                        <span
                          class="px-2 py-1 rounded-full text-xs font-medium"
                          [ngClass]="getInvoiceStatusClasses(invoice.status)"
                        >
                          {{ getInvoiceStatusLabel(invoice.status) }}
                        </span>
                      </td>
                      <td class="py-3 px-4 text-right">
                        <a
                          [href]="invoice.pdfUrl"
                          target="_blank"
                          class="text-primary-400 hover:text-primary-300 text-sm transition-colors"
                        >
                          Stahnout PDF
                        </a>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>

        <!-- Plans Modal -->
        <ph-modal
          [isOpen]="showPlans()"
          title="Vyberte plan"
          size="full"
          (closeEvent)="showPlans.set(false)"
        >
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            @for (tier of tiers; track tier.id) {
              <div
                role="button"
                tabindex="0"
                class="bg-slate-700/50 rounded-xl p-6 border-2 transition-all cursor-pointer hover:border-slate-500"
                [ngClass]="tier.id === currentTier()?.id ? 'border-primary-500' : 'border-transparent'"
                (click)="selectPlan(tier)"
                (keydown.enter)="selectPlan(tier)"
                (keydown.space)="selectPlan(tier)"
              >
                <!-- Popular Badge -->
                @if (tier.id === 'pro') {
                  <div class="flex justify-center mb-4">
                    <span class="px-3 py-1 bg-primary-600 text-white text-xs font-medium rounded-full">
                      Nejoblibenejsi
                    </span>
                  </div>
                }

                <div class="text-center mb-4">
                  <h3 class="text-lg font-semibold text-white">{{ tier.name }}</h3>
                  <p class="text-3xl font-bold text-white mt-2">
                    {{ tier.priceMonthly | number }} Kc
                    <span class="text-slate-400 text-sm font-normal">/mesic</span>
                  </p>
                </div>

                <ul class="space-y-2 mb-6">
                  <li class="flex items-center gap-2 text-slate-300 text-sm">
                    <svg class="w-4 h-4 text-success-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                    </svg>
                    {{ tier.maxCompanies === 999 ? 'Neomezene firmy' : tier.maxCompanies + ' firma' + (tier.maxCompanies > 1 ? 'y' : '') }}
                  </li>
                  <li class="flex items-center gap-2 text-slate-300 text-sm">
                    <svg class="w-4 h-4 text-success-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                    </svg>
                    {{ tier.postsPerMonth === null ? 'Neomezene posty' : (tier.postsPerMonth | number) + ' postu/mesic' }}
                  </li>
                  @for (feature of tier.features.slice(0, 3); track feature) {
                    <li class="flex items-center gap-2 text-slate-300 text-sm">
                      <svg class="w-4 h-4 text-success-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                      </svg>
                      {{ feature }}
                    </li>
                  }
                </ul>

                @if (tier.id === currentTier()?.id) {
                  <button
                    type="button"
                    disabled
                    class="w-full py-2 bg-slate-600 text-slate-400 font-medium rounded-lg cursor-not-allowed"
                  >
                    Aktualni plan
                  </button>
                } @else {
                  <button
                    type="button"
                    (click)="confirmPlanChange(tier); $event.stopPropagation()"
                    [disabled]="changingPlan()"
                    class="w-full py-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white font-medium rounded-lg transition-colors"
                  >
                    @if (isUpgrade(tier)) {
                      Upgradovat
                    } @else {
                      Vybrat
                    }
                  </button>
                }
              </div>
            }
          </div>
        </ph-modal>

        <!-- Plan Change Confirmation Modal -->
        <ph-modal
          [isOpen]="showPlanConfirm()"
          title="Potvrdit zmenu planu"
          size="md"
          [showFooter]="true"
          (closeEvent)="showPlanConfirm.set(false)"
        >
          @if (selectedTier(); as tier) {
            <div class="space-y-4">
              @if (isUpgrade(tier)) {
                <p class="text-slate-300">
                  Prechazite na plan <strong class="text-white">{{ tier.name }}</strong>.
                </p>
                <p class="text-slate-400 text-sm">
                  Budete presmerovani na platebni branu pro dokonceni platby.
                </p>
              } @else {
                <p class="text-slate-300">
                  Snizujete plan na <strong class="text-white">{{ tier.name }}</strong>.
                </p>
                <p class="text-warning-400 text-sm">
                  Zmena nabehne od dalsiho fakturacniho obdobi. Nektere funkce mohou byt omezeny.
                </p>
              }

              <div class="bg-slate-700/50 rounded-lg p-4">
                <div class="flex justify-between mb-2">
                  <span class="text-slate-400">Nova cena</span>
                  <span class="text-white font-medium">{{ tier.priceMonthly | number }} Kc/mesic</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-slate-400">Firmy</span>
                  <span class="text-white">{{ tier.maxCompanies === 999 ? 'Neomezene' : tier.maxCompanies }}</span>
                </div>
              </div>
            </div>
          }
          <div footer class="flex gap-3">
            <button
              type="button"
              (click)="showPlanConfirm.set(false)"
              class="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
            >
              Zrusit
            </button>
            <button
              type="button"
              (click)="executePlanChange()"
              [disabled]="changingPlan()"
              class="px-4 py-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white rounded-lg transition-colors flex items-center gap-2"
            >
              @if (changingPlan()) {
                <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              }
              Potvrdit
            </button>
          </div>
        </ph-modal>
      }
    </div>
  `,
})
export class BillingSettingsComponent implements OnInit {
  private billingService = inject(BillingService);
  private toastService = inject(PhToastService);

  loading = signal(true);
  portalLoading = signal(false);
  currentTier = signal<SubscriptionTier | null>(null);
  usage = signal<UsageStats | null>(null);
  paymentMethods = signal<PaymentMethod[]>([]);
  invoices = signal<LocalInvoice[]>([]);

  showPlans = signal(false);
  showPlanConfirm = signal(false);
  selectedTier = signal<SubscriptionTier | null>(null);
  changingPlan = signal(false);

  error = signal<string | null>(null);

  tiers = SUBSCRIPTION_TIERS;

  ngOnInit(): void {
    this.loadBillingData();
  }

  private async loadBillingData(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    try {
      const [usageResponse, invoicesResponse, paymentMethodsResponse] = await Promise.all([
        firstValueFrom(this.billingService.getUsageStats()),
        firstValueFrom(this.billingService.getInvoices()),
        firstValueFrom(this.billingService.getPaymentMethods()),
      ]);

      if (usageResponse?.status === 'success') {
        this.usage.set(usageResponse.data);
      }

      if (invoicesResponse?.status === 'success') {
        this.invoices.set(
          invoicesResponse.data.map((inv) => ({
            id: inv.id,
            date: inv.createdAt,
            number: inv.number,
            amount: inv.amount,
            status: inv.status,
            pdfUrl: inv.pdfUrl,
          }))
        );
      }

      if (paymentMethodsResponse?.status === 'success') {
        this.paymentMethods.set(paymentMethodsResponse.data);
      }

      // Mock current tier for demo
      this.currentTier.set(SUBSCRIPTION_TIERS.find((t) => t.id === 'pro')!);
    } catch {
      this.error.set('Nepodarilo se nacist fakturacni udaje. Zkuste to znovu.');
    } finally {
      this.loading.set(false);
    }
  }

  async retryLoad(): Promise<void> {
    this.error.set(null);
    await this.loadBillingData();
  }

  getTierClasses(tier: SubscriptionTier): string {
    const classes: Record<string, string> = {
      trial: 'bg-secondary-700 text-secondary-300',
      basic: 'bg-blue-600/20 text-blue-400',
      pro: 'bg-purple-600/20 text-purple-400',
      ultimate: 'bg-gradient-to-r from-primary-500 to-purple-500 text-white',
    };
    return classes[tier.id] || '';
  }

  getUsagePercent(used: number, limit: number): number {
    return Math.min((used / limit) * 100, 100);
  }

  getUsageBarClass(used: number, limit: number): string {
    const percentage = (used / limit) * 100;
    if (percentage >= 90) return 'bg-danger-500';
    if (percentage >= 70) return 'bg-warning-500';
    return 'bg-primary-500';
  }

  getInvoiceStatusClasses(status: InvoiceStatus): string {
    const classes: Record<InvoiceStatus, string> = {
      paid: 'bg-success-600/20 text-success-400',
      open: 'bg-warning-600/20 text-warning-400',
      void: 'bg-secondary-600/50 text-secondary-400',
      uncollectible: 'bg-danger-600/20 text-danger-400',
    };
    return classes[status];
  }

  getInvoiceStatusLabel(status: InvoiceStatus): string {
    const labels: Record<InvoiceStatus, string> = {
      paid: 'Zaplaceno',
      open: 'Ceka na platbu',
      void: 'Stornovano',
      uncollectible: 'Nedobytne',
    };
    return labels[status];
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('cs-CZ', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  isUpgrade(tier: SubscriptionTier): boolean {
    const currentTier = this.currentTier();
    if (!currentTier) return true;
    return tier.priceMonthly > currentTier.priceMonthly;
  }

  async openCustomerPortal(): Promise<void> {
    this.portalLoading.set(true);

    try {
      const response = await firstValueFrom(this.billingService.createPortalSession());
      if (response?.status === 'success' && response.data.url) {
        window.location.href = response.data.url;
      }
    } catch {
      this.toastService.error('Nepodarilo se otevrit portal. Zkuste to znovu.');
    } finally {
      this.portalLoading.set(false);
    }
  }

  selectPlan(tier: SubscriptionTier): void {
    if (tier.id === this.currentTier()?.id) return;
    this.confirmPlanChange(tier);
  }

  confirmPlanChange(tier: SubscriptionTier): void {
    this.selectedTier.set(tier);
    this.showPlans.set(false);
    this.showPlanConfirm.set(true);
  }

  async executePlanChange(): Promise<void> {
    const tier = this.selectedTier();
    if (!tier) return;

    this.changingPlan.set(true);

    try {
      if (this.isUpgrade(tier)) {
        const response = await firstValueFrom(
          this.billingService.createCheckoutSession({
            plan: tier.id,
            successUrl: window.location.href,
            cancelUrl: window.location.href,
          })
        );

        if (response?.status === 'success' && response.data.url) {
          window.location.href = response.data.url;
        }
      } else {
        // Downgrade - just show success message
        await new Promise((resolve) => setTimeout(resolve, 1000));
        this.currentTier.set(tier);
        this.showPlanConfirm.set(false);
        this.selectedTier.set(null);
        this.toastService.success('Plan byl uspesne zmenen');
      }
    } catch {
      this.toastService.error('Nepodarilo se zmenit plan. Zkuste to znovu.');
    } finally {
      this.changingPlan.set(false);
    }
  }

  async addPaymentMethod(): Promise<void> {
    try {
      const response = await firstValueFrom(this.billingService.createPortalSession());
      if (response?.status === 'success' && response.data.url) {
        window.location.href = response.data.url;
      }
    } catch {
      this.toastService.error('Nepodarilo se pridat platebni metodu.');
    }
  }

  async removePaymentMethod(method: PaymentMethod): Promise<void> {
    if (method.isDefault) {
      this.toastService.warning('Nelze smazat vychozi platebni metodu');
      return;
    }

    // Would call API here
    this.paymentMethods.update((methods) => methods.filter((m) => m.id !== method.id));
    this.toastService.success('Platebni metoda byla odstranena');
  }
}
