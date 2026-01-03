import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { GlassCardComponent } from '../../shared/components/glass-card/glass-card.component';

/**
 * Admin Dashboard Component
 *
 * Dashboard for Admin role (platform owner).
 * Shows:
 * - Total Revenue, Active Supervisors, Content Generated, System Health (KPI cards)
 * - Revenue Chart, User Growth, Tier Distribution, Top Marketers (charts)
 * - Quick Actions: Create Manager, View Organizations, System Health, Export Data
 * - Recent Activity Feed
 *
 * TODO: Implement full admin dashboard according to UI catalog
 */
@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, GlassCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Welcome Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
          <p class="text-slate-400">
            Systémový přehled a správa platformy
          </p>
        </div>
        <div class="flex items-center space-x-3">
          <button
            class="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
          >
            <svg class="w-5 h-5 inline-block mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Vytvořit Manager
          </button>
        </div>
      </div>

      <!-- KPI Cards Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <!-- Total Revenue -->
        <app-glass-card variant="default">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-slate-400 mb-1">Celkové příjmy</p>
              <p class="text-2xl font-bold text-white">245 890 Kč</p>
              <p class="text-xs text-success-400 mt-1">
                <svg class="w-3 h-3 inline-block" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z" clip-rule="evenodd"/>
                </svg>
                +12.5% vs minulý měsíc
              </p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-success-500/20 to-emerald-500/20 flex items-center justify-center">
              <svg class="w-6 h-6 text-success-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </app-glass-card>

        <!-- Active Supervisors -->
        <app-glass-card variant="default">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-slate-400 mb-1">Aktivní Supervisoři</p>
              <p class="text-2xl font-bold text-white">142</p>
              <p class="text-xs text-success-400 mt-1">
                +8 tento měsíc
              </p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center">
              <svg class="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
          </div>
        </app-glass-card>

        <!-- Content Generated -->
        <app-glass-card variant="default">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-slate-400 mb-1">Vygenerovaný obsah</p>
              <p class="text-2xl font-bold text-white">3,245</p>
              <p class="text-xs text-slate-400 mt-1">
                postů tento měsíc
              </p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
              <svg class="w-6 h-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
          </div>
        </app-glass-card>

        <!-- System Health -->
        <app-glass-card variant="default">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-slate-400 mb-1">Stav systému</p>
              <p class="text-2xl font-bold text-success-400">Zdravý</p>
              <p class="text-xs text-slate-400 mt-1">
                99.8% uptime
              </p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-success-500/20 to-emerald-500/20 flex items-center justify-center">
              <svg class="w-6 h-6 text-success-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </app-glass-card>
      </div>

      <!-- Coming Soon Info Card -->
      <app-glass-card variant="elevated" padding="xl">
        <div class="text-center py-8">
          <div class="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center">
            <svg class="w-10 h-10 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-white mb-2">Admin Dashboard v Přípravě</h3>
          <p class="text-slate-400 max-w-2xl mx-auto mb-6">
            Komplexní administrační rozhraní s grafy revenue, správou managerů,
            systémovými nastavením a podrobnou analytikou bude brzy k dispozici.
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
export class AdminDashboardComponent {}
