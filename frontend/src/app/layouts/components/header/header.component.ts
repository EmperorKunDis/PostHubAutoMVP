import {
  ChangeDetectionStrategy,
  Component,
  inject,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthStore } from '../../../core/stores/auth.store';
import { CompanyStore } from '../../../core/stores/company.store';
import { LogoRingComponent } from '../../../shared/components/logo-ring/logo-ring.component';
import { CompanySwitcherComponent } from '../../../shared/components/company-switcher/company-switcher.component';
import { NotificationBellComponent } from './notification-bell.component';
import { ProfileMenuComponent } from './profile-menu.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    LogoRingComponent,
    CompanySwitcherComponent,
    NotificationBellComponent,
    ProfileMenuComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="fixed top-0 left-0 right-0 h-16 z-50 header-glass">
      <div class="h-full px-4 lg:px-6 flex items-center justify-between">
        <!-- Left: Menu Toggle + Logo -->
        <div class="flex items-center gap-4">
          <!-- Mobile Menu Toggle -->
          <button
            (click)="menuToggle.emit()"
            class="lg:hidden p-2 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-xl transition-colors"
          >
            <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <!-- Logo -->
          <a routerLink="/app/dashboard" class="flex items-center gap-3 group">
            <app-logo-ring size="sm" [glow]="true" />
            <span class="hidden sm:block text-xl font-bold text-white group-hover:text-blue-400 transition-colors">
              PostHub
            </span>
          </a>

          <!-- Company Switcher (Desktop) -->
          @if (authStore.isSupervisor() && companyStore.hasCompanies()) {
            <div class="hidden lg:flex items-center gap-4">
              <div class="h-6 w-px bg-slate-700/50"></div>
              <app-company-switcher />
            </div>
          }
        </div>

        <!-- Right: Actions -->
        <div class="flex items-center gap-2">
          <!-- Search (Desktop) -->
          <button class="hidden md:flex items-center gap-2 px-4 py-2 text-slate-400 hover:text-white bg-slate-800/30 hover:bg-slate-800/50 border border-slate-700/50 rounded-xl transition-all">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <span class="text-sm">Hledat...</span>
            <kbd class="hidden lg:inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium bg-slate-700/50 text-slate-400 rounded">
              <span>⌘</span><span>K</span>
            </kbd>
          </button>

          <!-- Notifications -->
          <app-notification-bell />

          <!-- Divider -->
          <div class="h-6 w-px bg-slate-700/50 mx-1"></div>

          <!-- Profile -->
          <app-profile-menu (logout)="onLogout()" />
        </div>
      </div>
    </header>
  `,
  styles: [`
    :host { display: block; }

    .header-glass {
      background: linear-gradient(180deg, rgba(15, 23, 42, 0.95) 0%, rgba(15, 23, 42, 0.85) 100%);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border-bottom: 1px solid rgba(51, 65, 85, 0.5);
    }
  `],
})
export class HeaderComponent {
  protected readonly authStore = inject(AuthStore);
  protected readonly companyStore = inject(CompanyStore);

  /** Emitted when mobile menu toggle is clicked */
  menuToggle = output<void>();

  /** Emitted when logout is requested */
  logout = output<void>();

  onLogout(): void {
    this.logout.emit();
  }
}
