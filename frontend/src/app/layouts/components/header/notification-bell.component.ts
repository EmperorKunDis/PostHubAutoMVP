import {
  ChangeDetectionStrategy,
  Component,
  inject,
  HostListener,
  ElementRef,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CompanyStore } from '../../../core/stores/company.store';

@Component({
  selector: 'app-notification-bell',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="relative">
      <button
        (click)="toggleDropdown()"
        class="p-2 text-slate-400 hover:text-white rounded-xl transition-all duration-200 relative"
        [class.text-white]="isOpen()"
        [class.bg-slate-800]="isOpen()"
      >
        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        @if (hasPending()) {
          <span class="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-bold text-white bg-gradient-to-r from-red-500 to-pink-500 rounded-full shadow-lg">
            {{ getBadgeText() }}
          </span>
        }
      </button>

      @if (isOpen()) {
        <div class="absolute right-0 mt-2 w-80 glass-panel rounded-2xl shadow-2xl border border-slate-700/50 overflow-hidden z-50">
          <div class="px-4 py-3 border-b border-slate-700/50">
            <h3 class="font-semibold text-white">Oznameni</h3>
            <p class="text-xs text-slate-400">{{ pendingCount() }} ceka na schvaleni</p>
          </div>
          <div class="max-h-80 overflow-y-auto">
            @if (hasPending()) {
              <div class="divide-y divide-slate-700/30">
                <a routerLink="/app/content" [queryParams]="{ status: 'pending_approval' }" (click)="close()" class="block px-4 py-3 hover:bg-slate-800/50 transition-colors">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                      <svg class="w-5 h-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <p class="text-sm font-medium text-white">Obsah ke schvaleni</p>
                      <p class="text-xs text-slate-400">{{ pendingCount() }} polozek ceka na vasi kontrolu</p>
                    </div>
                  </div>
                </a>
              </div>
            } @else {
              <div class="px-4 py-8 text-center">
                <div class="w-12 h-12 mx-auto mb-3 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                  <svg class="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p class="text-sm text-slate-400">Zadna nova oznameni</p>
              </div>
            }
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
export class NotificationBellComponent {
  private companyStore = inject(CompanyStore);
  private elementRef = inject(ElementRef);

  /** Signal for dropdown open state */
  isOpen = signal(false);

  pendingCount = this.companyStore.pendingApprovalsTotal;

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

  hasPending(): boolean {
    return this.pendingCount() > 0;
  }

  getBadgeText(): string {
    const count = this.pendingCount();
    return count > 99 ? '99+' : String(count);
  }
}
