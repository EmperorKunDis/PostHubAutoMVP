import {
  ChangeDetectionStrategy,
  Component,
  inject,
  HostListener,
  ElementRef,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthStore } from '../../../core/stores/auth.store';
import { AvatarComponent } from '../../../shared/components/avatar/avatar.component';

@Component({
  selector: 'app-profile-menu',
  standalone: true,
  imports: [CommonModule, RouterModule, AvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="relative">
      <button
        (click)="toggleDropdown()"
        class="flex items-center gap-2 p-1.5 rounded-xl transition-all duration-200"
        [class.bg-slate-800]="isOpen()"
      >
        <app-avatar [name]="userName()" size="sm"></app-avatar>
        <div class="hidden sm:block text-left">
          <p class="text-sm font-medium text-white">{{ userName() }}</p>
          <p class="text-xs text-slate-400">{{ userRole() }}</p>
        </div>
        <svg class="w-4 h-4 text-slate-400 hidden sm:block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      @if (isOpen()) {
        <div class="absolute right-0 mt-2 w-64 glass-panel rounded-2xl shadow-2xl border border-slate-700/50 overflow-hidden z-50">
          <div class="px-4 py-3 border-b border-slate-700/50">
            <p class="font-medium text-white">{{ userName() }}</p>
            <p class="text-sm text-slate-400">{{ userEmail() }}</p>
            <div class="mt-2 flex items-center gap-2">
              <span class="px-2 py-0.5 text-xs font-medium rounded-full bg-blue-500/20 text-blue-400">{{ subscriptionPlan() }}</span>
              @if (isSupervisor()) {
                <span class="px-2 py-0.5 text-xs font-medium rounded-full bg-purple-500/20 text-purple-400">Supervisor</span>
              }
            </div>
          </div>
          <div class="py-2">
            <a routerLink="/app/settings/profile" (click)="close()" class="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-slate-800/50 transition-colors">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Muj profil
            </a>
            <a routerLink="/app/settings" (click)="close()" class="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-slate-800/50 transition-colors">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Nastaveni
            </a>
            <a routerLink="/app/settings/billing" (click)="close()" class="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-slate-800/50 transition-colors">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
              Fakturace
            </a>
          </div>
          <div class="border-t border-slate-700/50 py-2">
            <button
              (click)="onLogout()"
              class="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
            >
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Odhlasit se
            </button>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
    .glass-panel {
      background: linear-gradient(145deg, rgba(30, 41, 59, 0.95) 0%, rgba(15, 23, 42, 0.98) 100%);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
    }
  `],
})
export class ProfileMenuComponent {
  private authStore = inject(AuthStore);
  private elementRef = inject(ElementRef);

  /** Emitted when logout is requested */
  logout = output<void>();

  /** Signal for dropdown open state */
  isOpen = signal(false);

  userName = this.authStore.userName;
  userRole = this.authStore.userRole;
  isSupervisor = this.authStore.isSupervisor;
  subscriptionPlan = this.authStore.subscriptionPlan;

  userEmail(): string {
    return this.authStore.user()?.email ?? '';
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen.set(false);
    }
  }

  toggleDropdown(): void {
    this.isOpen.update(open => !open);
  }

  close(): void {
    this.isOpen.set(false);
  }

  onLogout(): void {
    this.close();
    this.logout.emit();
  }
}
