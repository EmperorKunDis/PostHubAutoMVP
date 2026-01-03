import { ChangeDetectionStrategy, Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthStore } from '../../../core/stores/auth.store';
import { CompanyStore } from '../../../core/stores/company.store';
import { GlassCardComponent } from '../../../shared/components/glass-card/glass-card.component';

interface StatCard {
  label: string;
  value: string | number;
  change?: number;
  icon: string;
  color: 'blue' | 'purple' | 'amber' | 'emerald' | 'cyan';
}

@Component({
  selector: 'app-stats-grid',
  standalone: true,
  imports: [CommonModule, GlassCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
      @for (stat of stats(); track stat.label) {
        <app-glass-card variant="hover" padding="md" class="h-full">
          <div class="flex items-start justify-between h-full">
            <div class="flex-1 min-w-0">
              <p class="text-slate-400 text-sm font-medium mb-1">{{ stat.label }}</p>
              <div class="flex items-baseline gap-2">
                <p class="text-2xl font-bold text-white">{{ stat.value }}</p>
                @if (stat.change !== undefined) {
                  <span
                    class="text-xs font-medium px-1.5 py-0.5 rounded"
                    [ngClass]="{
                      'bg-emerald-500/20 text-emerald-400': stat.change > 0,
                      'bg-red-500/20 text-red-400': stat.change < 0,
                      'bg-slate-700 text-slate-400': stat.change === 0
                    }"
                  >
                    {{ stat.change > 0 ? '+' : '' }}{{ stat.change }}%
                  </span>
                }
              </div>
            </div>
            <div
              class="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
              [ngClass]="getIconBgClass(stat.color)"
            >
              @switch (stat.icon) {
                @case ('companies') {
                  <svg [ngClass]="getIconClass(stat.color)" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                }
                @case ('pending') {
                  <svg [ngClass]="getIconClass(stat.color)" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                }
                @case ('subscription') {
                  <svg [ngClass]="getIconClass(stat.color)" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                  </svg>
                }
                @case ('personas') {
                  <svg [ngClass]="getIconClass(stat.color)" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                }
              }
            </div>
          </div>
        </app-glass-card>
      }
    </div>
  `,
})
export class StatsGridComponent {
  private authStore = inject(AuthStore);
  private companyStore = inject(CompanyStore);

  totalPersonas = computed(() =>
    this.companyStore.companies().reduce((sum, c) => sum + c.personaCount, 0)
  );

  stats = computed<StatCard[]>(() => [
    {
      label: 'Aktivní firmy',
      value: this.companyStore.companiesCount(),
      icon: 'companies',
      color: 'blue',
    },
    {
      label: 'Čeká na schválení',
      value: this.companyStore.pendingApprovalsTotal(),
      icon: 'pending',
      color: 'amber',
    },
    {
      label: 'Předplatné',
      value: this.formatSubscription(this.authStore.subscriptionPlan()),
      icon: 'subscription',
      color: 'emerald',
    },
    {
      label: 'Aktivní persony',
      value: this.totalPersonas(),
      icon: 'personas',
      color: 'purple',
    },
  ]);

  private formatSubscription(plan: string | undefined): string {
    if (!plan) return 'Trial';
    return plan.charAt(0).toUpperCase() + plan.slice(1);
  }

  getIconBgClass(color: StatCard['color']): string {
    const classes: Record<StatCard['color'], string> = {
      blue: 'bg-blue-500/20',
      purple: 'bg-purple-500/20',
      amber: 'bg-amber-500/20',
      emerald: 'bg-emerald-500/20',
      cyan: 'bg-cyan-500/20',
    };
    return classes[color];
  }

  getIconClass(color: StatCard['color']): string {
    const classes: Record<StatCard['color'], string> = {
      blue: 'text-blue-400',
      purple: 'text-purple-400',
      amber: 'text-amber-400',
      emerald: 'text-emerald-400',
      cyan: 'text-cyan-400',
    };
    return classes[color];
  }
}
