import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthStore } from '../../../core/stores/auth.store';
import { CompanyStore } from '../../../core/stores/company.store';
import { LogoRingComponent } from '../../../shared/components/logo-ring/logo-ring.component';
import { AvatarComponent } from '../../../shared/components/avatar/avatar.component';
import { CompanySwitcherComponent } from '../../../shared/components/company-switcher/company-switcher.component';
import { UpgradePromotionComponent } from './upgrade-promotion.component';

interface MenuItem {
  path: string;
  label: string;
  iconId: string;
  roles?: string[];
  exact?: boolean;
  badge?: () => number;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    LogoRingComponent,
    AvatarComponent,
    CompanySwitcherComponent,
    UpgradePromotionComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Overlay for mobile -->
    @if (isOpen()) {
      <button
        type="button"
        class="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden w-full h-full cursor-default"
        (click)="closeSidebar.emit()"
        (keyup.escape)="closeSidebar.emit()"
        (keyup.enter)="closeSidebar.emit()"
        aria-label="Close sidebar"
      ></button>
    }

    <!-- Sidebar -->
    <aside
      class="fixed left-0 top-0 lg:top-16 bottom-0 w-72 lg:w-64 sidebar-glass border-r border-slate-700/50 z-50 lg:z-30 transform transition-transform duration-300 lg:translate-x-0"
      [class.-translate-x-full]="!isOpen()"
      [class.translate-x-0]="isOpen()"
    >
      <!-- Mobile Header -->
      <div class="lg:hidden flex items-center justify-between p-4 border-b border-slate-700/50">
        <div class="flex items-center gap-3">
          <app-logo-ring size="sm" />
          <span class="text-lg font-bold text-white">PostHub</span>
        </div>
        <button
          (click)="closeSidebar.emit()"
          class="p-2 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-xl transition-colors"
        >
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Mobile Company Switcher -->
      @if (authStore.isSupervisor() && companyStore.hasCompanies()) {
        <div class="lg:hidden p-4 border-b border-slate-700/50">
          <app-company-switcher />
        </div>
      }

      <!-- Navigation -->
      <nav class="flex-1 overflow-y-auto p-3 space-y-1">
        @for (item of menuItems; track item.path) {
          @if (!item.roles || item.roles.includes(userRole()!)) {
            <a
              [routerLink]="item.path"
              routerLinkActive="nav-item-active"
              [routerLinkActiveOptions]="{ exact: item.exact ?? false }"
              (click)="onNavClick()"
              class="nav-item"
            >
              <!-- Icons using @switch -->
              @switch (item.iconId) {
                @case ('dashboard') {
                  <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                }
                @case ('companies') {
                  <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                }
                @case ('personas') {
                  <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                }
                @case ('content') {
                  <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                }
                @case ('calendar') {
                  <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                }
                @case ('settings') {
                  <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                }
              }

              <span class="flex-1">{{ item.label }}</span>

              @if (item.badge && item.badge() > 0) {
                <span class="px-2 py-0.5 text-[10px] font-bold bg-amber-500/20 text-amber-400 rounded-full">
                  {{ item.badge() > 99 ? '99+' : item.badge() }}
                </span>
              }
            </a>
          }
        }
      </nav>

      <!-- Upgrade Promotion -->
      <div class="p-3 border-t border-slate-700/50">
        <app-upgrade-promotion />
      </div>

      <!-- User Card (Mobile) -->
      <div class="lg:hidden p-4 border-t border-slate-700/50">
        <div class="flex items-center gap-3">
          <app-avatar [name]="userName()" size="md" />
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-white truncate">{{ userName() }}</p>
            <p class="text-xs text-slate-400 capitalize">{{ userRole() }}</p>
          </div>
        </div>
      </div>
    </aside>
  `,
  styles: [`
    :host { display: block; }

    .sidebar-glass {
      background: linear-gradient(180deg, rgba(15, 23, 42, 0.98) 0%, rgba(15, 23, 42, 0.95) 100%);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
    }

    .nav-item {
      @apply flex items-center gap-3 px-4 py-3 text-slate-400 rounded-xl transition-all duration-200;
    }

    .nav-item:hover {
      @apply text-white bg-slate-800/50;
    }

    .nav-item-active {
      @apply text-white bg-gradient-to-r from-blue-500/20 to-purple-500/10 border border-blue-500/30;
    }

    .nav-item-active svg {
      @apply text-blue-400;
    }
  `],
})
export class SidebarComponent {
  protected readonly authStore = inject(AuthStore);
  protected readonly companyStore = inject(CompanyStore);

  /** Whether the sidebar is open (for mobile) */
  isOpen = input<boolean>(true);

  /** Emitted when sidebar should be closed */
  closeSidebar = output<void>();

  userRole = this.authStore.userRole;
  userName = this.authStore.userName;

  menuItems: MenuItem[] = [
    {
      path: '/app/dashboard',
      label: 'Dashboard',
      iconId: 'dashboard',
      exact: true,
    },
    {
      path: '/app/companies',
      label: 'Firmy',
      iconId: 'companies',
      roles: ['supervisor'],
    },
    {
      path: '/app/personas',
      label: 'Persony',
      iconId: 'personas',
    },
    {
      path: '/app/content',
      label: 'Obsah',
      iconId: 'content',
      badge: () => this.companyStore.pendingApprovalsTotal(),
    },
    {
      path: '/app/content',
      label: 'Kalendar',
      iconId: 'calendar',
    },
    {
      path: '/app/settings',
      label: 'Nastaveni',
      iconId: 'settings',
    },
  ];

  onNavClick(): void {
    // Close sidebar on mobile after navigation
    if (window.innerWidth < 1024) {
      this.closeSidebar.emit();
    }
  }
}
