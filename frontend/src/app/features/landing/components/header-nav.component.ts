import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-landing-header-nav',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav
      class="fixed top-0 w-full z-50 transition-all duration-300 bg-slate-950/80 backdrop-blur-xl border-b border-white/5"
      [class.scrolled]="isScrolled()"
    >
      <div class="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <!-- Logo -->
        <a
          routerLink="/"
          class="flex items-center gap-3 cursor-pointer group interactive-target"
        >
          <div class="logo-ring">
            <div class="flex items-center font-extrabold text-xl tracking-tight">
              <span class="text-white">Post</span>
              <span class="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-1.5 py-0.5 rounded-md ml-0.5">Hub</span>
            </div>
          </div>
        </a>

        <!-- Desktop Navigation -->
        <div class="hidden lg:flex items-center gap-10">
          @for (link of navLinks; track link.href) {
            <a
              [href]="link.href"
              class="text-sm font-medium text-slate-400 hover:text-white transition-colors interactive-target"
              (click)="scrollToSection($event, link.href)"
            >
              {{ link.label }}
            </a>
          }
        </div>

        <!-- CTA Buttons -->
        <div class="flex items-center gap-4">
          <a
            routerLink="/auth/login"
            class="hidden sm:flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white transition-colors interactive-target"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
            </svg>
            <span>Přihlásit se</span>
          </a>
          <a
            routerLink="/auth/register"
            class="group relative px-6 py-2.5 rounded-xl bg-blue-500 text-white font-bold text-sm shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:-translate-y-0.5 transition-all overflow-hidden interactive-target"
          >
            <span class="relative z-10 flex items-center gap-2">
              Vyzkoušet zdarma
              <svg class="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </span>
            <div class="absolute inset-0 bg-gradient-to-r from-violet-500 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </a>

          <!-- Mobile Menu Button -->
          <button
            (click)="toggleMobileMenu()"
            class="lg:hidden p-2 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-xl transition-colors"
          >
            <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              @if (mobileMenuOpen()) {
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              } @else {
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>
      </div>

      <!-- Mobile Menu -->
      @if (mobileMenuOpen()) {
        <div class="lg:hidden bg-slate-900/95 backdrop-blur-xl border-t border-slate-800/50">
          <div class="px-6 py-4 space-y-3">
            @for (link of navLinks; track link.href) {
              <a
                [href]="link.href"
                class="block py-3 text-sm font-medium text-slate-400 hover:text-white transition-colors"
                (click)="scrollToSection($event, link.href); mobileMenuOpen.set(false)"
              >
                {{ link.label }}
              </a>
            }
            <div class="pt-4 border-t border-slate-800/50">
              <a
                routerLink="/auth/login"
                class="block py-3 text-sm font-medium text-slate-400 hover:text-white transition-colors"
              >
                Přihlásit se
              </a>
            </div>
          </div>
        </div>
      }
    </nav>
  `,
  styles: [`
    :host { display: block; }

    nav.scrolled {
      background: rgba(2, 6, 23, 0.95);
      border-bottom-color: rgba(51, 65, 85, 0.5);
    }

    .logo-ring {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 10px 16px;
      border-radius: 12px;
      background: #0f172a;
    }

    .logo-ring::before {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: 12px;
      padding: 2px;
      background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 35%, #06b6d4 65%, #10b981 100%);
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask-composite: exclude;
    }
  `],
})
export class LandingHeaderNavComponent {
  isScrolled = signal(false);
  mobileMenuOpen = signal(false);

  navLinks = [
    { href: '#features', label: 'Funkce' },
    { href: '#how-it-works', label: 'Jak to funguje' },
    { href: '#pricing', label: 'Ceník' },
    { href: '#testimonials', label: 'Reference' },
    { href: '#faq', label: 'FAQ' },
  ];

  @HostListener('window:scroll')
  onScroll(): void {
    this.isScrolled.set(window.scrollY > 50);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((v) => !v);
  }

  scrollToSection(event: Event, href: string): void {
    event.preventDefault();
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
