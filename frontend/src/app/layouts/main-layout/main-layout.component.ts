import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthStore } from '../../core/stores/auth.store';
import { CompanyStore } from '../../core/stores/company.store';
import { HeaderComponent } from '../components/header/header.component';
import { SidebarComponent } from '../components/sidebar/sidebar.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent, SidebarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-slate-950 relative overflow-hidden">
      <!-- Ambient Background -->
      <div class="ambient-mesh">
        <div class="blob blob-1"></div>
        <div class="blob blob-2"></div>
        <div class="blob blob-3"></div>
      </div>

      <!-- Grid Pattern Overlay -->
      <div class="grid-pattern"></div>

      <!-- Header -->
      <app-header
        (menuToggle)="toggleMobileMenu()"
        (logout)="logout()"
      />

      <!-- Sidebar -->
      <app-sidebar
        [isOpen]="isMobileMenuOpen()"
        (closeSidebar)="closeMobileMenu()"
      />

      <!-- Main Content -->
      <main class="relative pt-16 lg:pl-64 min-h-screen">
        <div class="p-4 lg:p-6">
          <router-outlet />
        </div>
      </main>
    </div>
  `,
  styles: [`
    :host { display: block; }

    .ambient-mesh {
      position: fixed;
      inset: 0;
      overflow: hidden;
      pointer-events: none;
      z-index: 0;
    }

    .blob {
      position: absolute;
      border-radius: 50%;
      filter: blur(100px);
      opacity: 0.3;
      animation: float 20s ease-in-out infinite;
    }

    .blob-1 {
      width: 600px;
      height: 600px;
      background: linear-gradient(135deg, #3b82f6, #8b5cf6);
      top: -200px;
      left: -100px;
    }

    .blob-2 {
      width: 500px;
      height: 500px;
      background: linear-gradient(135deg, #8b5cf6, #06b6d4);
      top: 50%;
      right: -150px;
      animation-delay: -5s;
    }

    .blob-3 {
      width: 400px;
      height: 400px;
      background: linear-gradient(135deg, #10b981, #3b82f6);
      bottom: -100px;
      left: 30%;
      animation-delay: -10s;
    }

    @keyframes float {
      0%, 100% {
        transform: translate(0, 0) scale(1);
      }
      33% {
        transform: translate(30px, -30px) scale(1.05);
      }
      66% {
        transform: translate(-20px, 20px) scale(0.95);
      }
    }

    .grid-pattern {
      position: fixed;
      inset: 0;
      background-image:
        linear-gradient(rgba(255, 255, 255, 0.02) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.02) 1px, transparent 1px);
      background-size: 50px 50px;
      pointer-events: none;
      z-index: 0;
    }
  `],
})
export class MainLayoutComponent implements OnInit {
  private authStore = inject(AuthStore);
  private companyStore = inject(CompanyStore);
  private router = inject(Router);

  /** Signal for mobile menu open state */
  isMobileMenuOpen = signal(false);

  ngOnInit(): void {
    if (this.authStore.isSupervisor()) {
      this.companyStore.loadCompanies();
    }
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update(open => !open);
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }

  logout(): void {
    this.authStore.logout();
    this.companyStore.reset();
    this.router.navigate(['/auth/login']);
  }
}
