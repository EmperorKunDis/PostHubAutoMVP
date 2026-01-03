import { ChangeDetectionStrategy, Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthStore } from '../../../core/stores/auth.store';
import { GlassCardComponent } from '../../../shared/components/glass-card/glass-card.component';

@Component({
  selector: 'app-welcome-card',
  standalone: true,
  imports: [CommonModule, RouterModule, GlassCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-glass-card variant="gradient-border" padding="lg">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div class="flex-1">
          <div class="flex items-center gap-2 mb-2">
            @if (greeting().emoji) {
              <span class="text-2xl">{{ greeting().emoji }}</span>
            }
            <span class="px-2 py-0.5 text-xs font-medium bg-blue-500/20 text-blue-400 rounded-full capitalize">
              {{ userRole() }}
            </span>
          </div>
          <h1 class="text-2xl lg:text-3xl font-bold text-white mb-2">
            {{ greeting().text }}, {{ firstName() }}!
          </h1>
          <p class="text-slate-400">
            {{ roleDescription() }}
          </p>
        </div>

        <div class="flex flex-wrap gap-3">
          @if (isSupervisor()) {
            <a
              routerLink="/app/companies/new"
              class="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-500/25"
            >
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              Přidat firmu
            </a>
          }
          <a
            routerLink="/app/content"
            class="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-800/50 hover:bg-slate-700/50 text-white font-medium rounded-xl border border-slate-700/50 transition-all"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Zobrazit obsah
          </a>
        </div>
      </div>
    </app-glass-card>
  `,
})
export class WelcomeCardComponent {
  private authStore = inject(AuthStore);

  userRole = this.authStore.userRole;
  isSupervisor = this.authStore.isSupervisor;

  firstName = computed(() => this.authStore.user()?.firstName ?? '');

  greeting = computed(() => {
    const hour = new Date().getHours();
    if (hour < 12) return { text: 'Dobre rano', emoji: '' };
    if (hour < 18) return { text: 'Dobre odpoledne', emoji: '' };
    return { text: 'Dobry vecer', emoji: '' };
  });

  roleDescription = computed(() => {
    switch (this.userRole()) {
      case 'supervisor':
        return 'Spravujte sve firmy, persony a obsah na jednom miste.';
      case 'marketer':
        return 'Prehled vasich prirazenych klientu a obsahu.';
      case 'manager':
        return 'Monitorujte vykon vaseho tymu a schvalujte obsah.';
      case 'admin':
        return 'Administrace platformy a uzivatelu.';
      default:
        return 'Vitejte v PostHub platforme.';
    }
  });
}
