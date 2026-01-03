import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthStore } from '../../core/stores/auth.store';
import { CompanyStore } from '../../core/stores/company.store';
import { ContentStore } from '../../core/stores/content.store';
import { WelcomeCardComponent } from './components/welcome-card.component';
import { StatsGridComponent } from './components/stats-grid.component';
import { PendingApprovalsComponent } from './components/pending-approvals.component';
import { UpcomingPostsComponent } from './components/upcoming-posts.component';
import { QuickActionsComponent } from './components/quick-actions.component';
import { CompaniesGridComponent } from './components/companies-grid.component';
import { GlassCardComponent } from '../../shared/components/glass-card/glass-card.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    WelcomeCardComponent,
    StatsGridComponent,
    PendingApprovalsComponent,
    UpcomingPostsComponent,
    QuickActionsComponent,
    CompaniesGridComponent,
    GlassCardComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Welcome Card -->
      <app-welcome-card />

      @if (authStore.isSupervisor()) {
        <!-- Stats Grid -->
        <app-stats-grid />

        @if (companyStore.hasCompanies()) {
          <!-- Main Content Grid -->
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Left Column: Pending & Upcoming -->
            <div class="lg:col-span-2 space-y-6">
              <app-pending-approvals />
              <app-quick-actions />
            </div>

            <!-- Right Column: Upcoming Posts -->
            <div>
              <app-upcoming-posts />
            </div>
          </div>

          <!-- Companies Grid -->
          <app-companies-grid />
        } @else {
          <!-- Empty State for New Users -->
          <app-companies-grid />
        }
      }

      <!-- Marketer Dashboard -->
      @if (authStore.isMarketer()) {
        <app-glass-card variant="default" padding="xl">
          <div class="text-center py-8">
            <div class="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
              <svg class="w-10 h-10 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h3 class="text-xl font-semibold text-white mb-2">Marketer Dashboard</h3>
            <p class="text-slate-400 max-w-md mx-auto">
              Přehled přiřazených klientů bude brzy k dispozici.
            </p>
          </div>
        </app-glass-card>
      }

      <!-- Manager Dashboard -->
      @if (authStore.isManager()) {
        <app-glass-card variant="default" padding="xl">
          <div class="text-center py-8">
            <div class="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
              <svg class="w-10 h-10 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 class="text-xl font-semibold text-white mb-2">Manager Dashboard</h3>
            <p class="text-slate-400 max-w-md mx-auto">
              Přehled týmu bude brzy k dispozici.
            </p>
          </div>
        </app-glass-card>
      }

      <!-- Admin Dashboard -->
      @if (authStore.isAdmin()) {
        <app-glass-card variant="default" padding="xl">
          <div class="text-center py-8">
            <div class="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center">
              <svg class="w-10 h-10 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h3 class="text-xl font-semibold text-white mb-2">Admin Dashboard</h3>
            <p class="text-slate-400 max-w-md mx-auto">
              Administrační rozhraní bude brzy k dispozici.
            </p>
          </div>
        </app-glass-card>
      }
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  authStore = inject(AuthStore);
  companyStore = inject(CompanyStore);
  private contentStore = inject(ContentStore);

  ngOnInit(): void {
    if (this.authStore.isSupervisor()) {
      this.companyStore.loadCompanies();
    }
  }
}
