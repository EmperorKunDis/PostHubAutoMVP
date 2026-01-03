import { ChangeDetectionStrategy, Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

interface NavItem {
  path: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-settings-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div>
        <h1 class="text-2xl font-bold text-white">Nastaveni</h1>
        <p class="text-secondary-400 mt-1">Sprava vaseho uctu a preferenci</p>
      </div>

      <div class="flex flex-col lg:flex-row gap-6">
        <!-- Mobile Tab Navigation -->
        <div class="lg:hidden">
          <button
            type="button"
            (click)="toggleMobileMenu()"
            class="w-full flex items-center justify-between px-4 py-3 bg-secondary-800 border border-secondary-700 rounded-xl text-white"
          >
            <div class="flex items-center gap-3">
              <span [innerHTML]="activeNavItem()?.icon" class="w-5 h-5"></span>
              <span>{{ activeNavItem()?.label }}</span>
            </div>
            <svg
              class="w-5 h-5 transition-transform"
              [class.rotate-180]="mobileMenuOpen()"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          @if (mobileMenuOpen()) {
            <div class="mt-2 bg-secondary-800 rounded-xl border border-secondary-700 p-2 animate-in fade-in slide-in-from-top-2 duration-200">
              @for (item of navItems; track item.path) {
                <a
                  [routerLink]="item.path"
                  (click)="mobileMenuOpen.set(false)"
                  routerLinkActive="bg-primary-600/20 text-primary-400"
                  [routerLinkActiveOptions]="{ exact: true }"
                  class="flex items-center gap-3 px-4 py-3 rounded-lg text-secondary-300 hover:text-white hover:bg-secondary-700 transition-colors"
                >
                  <span [innerHTML]="item.icon" class="w-5 h-5"></span>
                  <span>{{ item.label }}</span>
                </a>
              }
            </div>
          }
        </div>

        <!-- Desktop Sidebar Navigation -->
        <nav class="hidden lg:block lg:w-64 flex-shrink-0">
          <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-2 sticky top-24">
            @for (item of navItems; track item.path) {
              <a
                [routerLink]="item.path"
                routerLinkActive="bg-primary-600/20 text-primary-400"
                [routerLinkActiveOptions]="{ exact: true }"
                class="flex items-center gap-3 px-4 py-3 rounded-lg text-secondary-300 hover:text-white hover:bg-secondary-700 transition-colors"
              >
                <span [innerHTML]="item.icon" class="w-5 h-5"></span>
                <span>{{ item.label }}</span>
              </a>
            }
          </div>
        </nav>

        <!-- Content Area -->
        <div class="flex-1 min-w-0">
          <router-outlet />
        </div>
      </div>
    </div>
  `,
})
export class SettingsLayoutComponent {
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  mobileMenuOpen = signal(false);
  currentPath = signal('profile');

  navItems: NavItem[] = [
    {
      path: 'profile',
      label: 'Profil',
      icon: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>',
    },
    {
      path: 'billing',
      label: 'Fakturace',
      icon: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>',
    },
    {
      path: 'team',
      label: 'Tym',
      icon: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>',
    },
    {
      path: 'notifications',
      label: 'Notifikace',
      icon: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>',
    },
  ];

  activeNavItem = computed(() => {
    return this.navItems.find((item) => item.path === this.currentPath()) || this.navItems[0];
  });

  constructor() {
    // Track current route
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((event) => {
        const segments = event.urlAfterRedirects.split('/');
        const lastSegment = segments[segments.length - 1];
        this.currentPath.set(lastSegment || 'profile');
      });
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((v) => !v);
  }
}
