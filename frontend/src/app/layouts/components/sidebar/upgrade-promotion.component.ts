import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthStore } from '../../../core/stores/auth.store';

@Component({
  selector: 'app-upgrade-promotion',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (shouldShow()) {
      <div class="mx-3 p-4 rounded-2xl bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-cyan-500/10 border border-blue-500/20">
        <div class="flex items-start gap-3">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
            <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div class="flex-1 min-w-0">
            <h4 class="text-sm font-semibold text-white mb-1">
              @if (isTrial()) {
                Zkušební období
              } @else {
                Upgradujte na Pro
              }
            </h4>
            <p class="text-xs text-slate-400 mb-3">
              @if (isTrial()) {
                Zbývá vám {{ daysRemaining() }} dní. Upgradujte pro plný přístup.
              } @else {
                Získejte neomezené firmy, persony a prioritní AI generování.
              }
            </p>
            <a
              routerLink="/app/settings/billing"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-lg transition-all shadow-lg shadow-blue-500/25"
            >
              @if (isTrial()) {
                Vybrat plán
              } @else {
                Upgradovat
              }
              <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    }
  `,
})
export class UpgradePromotionComponent {
  private authStore = inject(AuthStore);

  subscriptionPlan = this.authStore.subscriptionPlan;

  shouldShow(): boolean {
    const plan = this.subscriptionPlan();
    return plan === 'trial' || plan === 'basic';
  }

  isTrial(): boolean {
    return this.subscriptionPlan() === 'trial';
  }

  daysRemaining(): number {
    // This would come from the organization data
    // For now, return a placeholder
    return 14;
  }
}
