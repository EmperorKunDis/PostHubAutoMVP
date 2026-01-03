import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { GlassCardComponent } from '../../shared/components/glass-card/glass-card.component';

/**
 * Marketer Dashboard Component
 *
 * Dashboard for Marketer role (content manager).
 * Shows:
 * - My Supervisors, Pending Approvals, Generated This Month, Affiliate Earnings (KPI cards)
 * - Content Calendar Widget (mini)
 * - My Supervisors Table
 * - Affiliate Performance Stats
 * - Quick Actions: Bulk Generate, Affiliate Dashboard
 *
 * TODO: Implement full marketer dashboard according to UI catalog
 */
@Component({
  selector: 'app-marketer-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, GlassCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Welcome Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-white mb-2">Marketer Dashboard</h1>
          <p class="text-slate-400">
            Přehled klientů a generování obsahu
          </p>
        </div>
        <div class="flex items-center space-x-3">
          <button
            class="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
          >
            <svg class="w-5 h-5 inline-block mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Hromadně generovat
          </button>
        </div>
      </div>

      <!-- KPI Cards Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <!-- My Supervisors -->
        <app-glass-card variant="default">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-slate-400 mb-1">Moji Supervisoři</p>
              <p class="text-2xl font-bold text-white">15</p>
              <p class="text-xs text-success-400 mt-1">
                Všichni aktivní
              </p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center">
              <svg class="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
          </div>
        </app-glass-card>

        <!-- Pending Approvals -->
        <app-glass-card variant="default">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-slate-400 mb-1">Čeká na schválení</p>
              <p class="text-2xl font-bold text-white">8</p>
              <p class="text-xs text-warning-400 mt-1">
                vyžaduje akci
              </p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-warning-500/20 to-orange-500/20 flex items-center justify-center">
              <svg class="w-6 h-6 text-warning-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </app-glass-card>

        <!-- Generated This Month -->
        <app-glass-card variant="default">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-slate-400 mb-1">Vygenerováno tento měsíc</p>
              <p class="text-2xl font-bold text-white">142</p>
              <p class="text-xs text-success-400 mt-1">
                <svg class="w-3 h-3 inline-block" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z" clip-rule="evenodd"/>
                </svg>
                postů
              </p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
              <svg class="w-6 h-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
          </div>
        </app-glass-card>

        <!-- Affiliate Earnings -->
        <app-glass-card variant="default">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-slate-400 mb-1">Affiliate příjem</p>
              <p class="text-2xl font-bold text-white">12 450 Kč</p>
              <p class="text-xs text-success-400 mt-1">
                tento měsíc
              </p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-success-500/20 to-emerald-500/20 flex items-center justify-center">
              <svg class="w-6 h-6 text-success-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </app-glass-card>
      </div>

      <!-- Coming Soon Info Card -->
      <app-glass-card variant="elevated" padding="xl">
        <div class="text-center py-8">
          <div class="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
            <svg class="w-10 h-10 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-white mb-2">Marketer Dashboard v Přípravě</h3>
          <p class="text-slate-400 max-w-2xl mx-auto mb-6">
            Kompletní přehled supervisorů, content calendar widget, tabulka klientů,
            affiliate statistiky a nástroje pro hromadné generování budou brzy k dispozici.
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
export class MarketerDashboardComponent {}
