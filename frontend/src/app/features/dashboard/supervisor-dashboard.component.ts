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

/**
 * Supervisor Dashboard Component
 *
 * Dashboard for Supervisor role (paying customers).
 * Shows:
 * - Welcome card with tier badge
 * - KPI stats (companies, personas, posts)
 * - Pending approvals
 * - Upcoming posts
 * - Quick actions
 * - Companies grid
 */
@Component({
  selector: 'app-supervisor-dashboard',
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
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Welcome Card -->
      <app-welcome-card />

      <!-- Stats Grid -->
      <app-stats-grid />

      @if (companyStore.hasCompanies()) {
        <!-- Main Content Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Left Column: Pending & Quick Actions -->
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
    </div>
  `,
})
export class SupervisorDashboardComponent implements OnInit {
  authStore = inject(AuthStore);
  companyStore = inject(CompanyStore);
  private contentStore = inject(ContentStore);

  ngOnInit(): void {
    // Load companies for supervisor
    this.companyStore.loadCompanies();
  }
}
