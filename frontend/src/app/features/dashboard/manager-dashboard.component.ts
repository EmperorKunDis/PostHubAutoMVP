import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { GlassCardComponent } from '../../shared/components/glass-card/glass-card.component';

/**
 * Manager Dashboard Component
 *
 * Dashboard for Manager role (team lead).
 * Shows:
 * - My Marketers, Total Supervisors, Pending Review, Team Performance (KPI cards)
 * - Marketer Performance, Approval Rate, Supervisor Satisfaction (charts)
 * - My Marketers Table
 * - Pending Reviews List
 * - Quick Actions: Add Marketer, Assign Supervisor, Team Report
 *
 * TODO: Implement full manager dashboard according to UI catalog
 */
@Component({
  selector: 'app-manager-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, GlassCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Welcome Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-white mb-2">Manager Dashboard</h1>
          <p class="text-slate-400">
            Přehled týmu a výkonnosti
          </p>
        </div>
        <div class="flex items-center space-x-3">
          <button
            class="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
          >
            <svg class="w-5 h-5 inline-block mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Přidat Marketera
          </button>
        </div>
      </div>

      <!-- KPI Cards Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <!-- My Marketers -->
        <app-glass-card variant="default">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-slate-400 mb-1">Moji Marketeři</p>
              <p class="text-2xl font-bold text-white">12</p>
              <p class="text-xs text-success-400 mt-1">
                Všichni aktivní
              </p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
              <svg class="w-6 h-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
          </div>
        </app-glass-card>

        <!-- Total Supervisors -->
        <app-glass-card variant="default">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-slate-400 mb-1">Celkem Supervisorů</p>
              <p class="text-2xl font-bold text-white">89</p>
              <p class="text-xs text-slate-400 mt-1">
                pod mým týmem
              </p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center">
              <svg class="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
          </div>
        </app-glass-card>

        <!-- Pending Review -->
        <app-glass-card variant="default">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-slate-400 mb-1">Čeká na review</p>
              <p class="text-2xl font-bold text-white">24</p>
              <p class="text-xs text-warning-400 mt-1">
                vyžaduje pozornost
              </p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-warning-500/20 to-orange-500/20 flex items-center justify-center">
              <svg class="w-6 h-6 text-warning-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
          </div>
        </app-glass-card>

        <!-- Team Performance -->
        <app-glass-card variant="default">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-slate-400 mb-1">Výkon týmu</p>
              <p class="text-2xl font-bold text-white">87%</p>
              <p class="text-xs text-success-400 mt-1">
                <svg class="w-3 h-3 inline-block" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z" clip-rule="evenodd"/>
                </svg>
                +5% vs minulý měsíc
              </p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-success-500/20 to-emerald-500/20 flex items-center justify-center">
              <svg class="w-6 h-6 text-success-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
          </div>
        </app-glass-card>
      </div>

      <!-- Coming Soon Info Card -->
      <app-glass-card variant="elevated" padding="xl">
        <div class="text-center py-8">
          <div class="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
            <svg class="w-10 h-10 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-white mb-2">Manager Dashboard v Přípravě</h3>
          <p class="text-slate-400 max-w-2xl mx-auto mb-6">
            Kompletní přehled týmu, grafy výkonnosti marketerů, tabulka marketérů
            s detaily, fronta na review a rychlé akce budou brzy k dispozici.
          </p>
          <div class="flex justify-center space-x-4">
            <button
              [routerLink]="['/app/settings']"
              class="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
            >
              Přejít na nastavení
            </button>
          </div>
        </div>
      </app-glass-card>
    </div>
  `,
})
export class ManagerDashboardComponent {}
