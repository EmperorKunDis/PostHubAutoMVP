
import { ChangeDetectionStrategy, Component, Injectable, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

export type PhToastType = 'success' | 'error' | 'warning' | 'info';

export interface PhToast {
    id: string;
    type: PhToastType;
    title?: string;
    message: string;
    duration?: number;
}

@Injectable({ providedIn: 'root' })
export class PhToastService {
    private toastsSignal = signal<PhToast[]>([]);
    toasts = this.toastsSignal.asReadonly();

    show(message: string, type: PhToastType = 'info', title?: string, duration = 5000): void {
        const id = Math.random().toString(36).slice(2, 9);
        const toast: PhToast = { id, type, title, message, duration };

        this.toastsSignal.update((toasts) => [...toasts, toast]);

        if (duration > 0) {
            setTimeout(() => this.dismiss(id), duration);
        }
    }

    success(message: string, title?: string, duration?: number): void {
        this.show(message, 'success', title, duration);
    }

    error(message: string, title?: string, duration?: number): void {
        this.show(message, 'error', title, duration);
    }

    warning(message: string, title?: string, duration?: number): void {
        this.show(message, 'warning', title, duration);
    }

    info(message: string, title?: string, duration?: number): void {
        this.show(message, 'info', title, duration);
    }

    dismiss(id: string): void {
        this.toastsSignal.update((toasts) => toasts.filter((t) => t.id !== id));
    }

    dismissAll(): void {
        this.toastsSignal.set([]);
    }
}

@Component({
    selector: 'ph-toast-container',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="fixed top-4 right-4 z-[100] flex flex-col gap-3 w-full max-w-sm pointer-events-none p-4 sm:p-0">
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="pointer-events-auto relative overflow-hidden rounded-xl border p-4 shadow-xl backdrop-blur-xl transition-all animate-slide-in"
          [ngClass]="getClasses(toast.type)"
        >
          <div class="flex items-start gap-4">
            <!-- Icon -->
            <div [ngClass]="getIconBgClasses(toast.type)" class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-opacity-20">
               <span class="text-xl">{{ getIcon(toast.type) }}</span>
            </div>
            
            <!-- Content -->
            <div class="flex-1 min-w-0 pt-1">
              @if (toast.title) {
                <h3 class="text-sm font-semibold text-white mb-0.5 leading-none">{{ toast.title }}</h3>
              }
              <p class="text-sm opacity-90 leading-relaxed" [class.font-medium]="!toast.title" [class.text-slate-100]="!!toast.title" [class.text-white]="!toast.title">
                {{ toast.message }}
              </p>
            </div>

            <!-- Close -->
            <button
              (click)="toastService.dismiss(toast.id)"
              class="flex-shrink-0 -mr-2 -mt-2 p-2 rounded-lg opacity-60 hover:opacity-100 hover:bg-white/10 transition-all"
            >
              <svg class="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <!-- Progress bar (simulated visual flair) -->
          <div class="absolute bottom-0 left-0 h-1 bg-white/20 w-full overflow-hidden">
             <!-- Could implement animate-shrink if needed, keeping static for now or style-based -->
          </div>
        </div>
      }
    </div>
  `,
    styles: [`
    @keyframes slide-in {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    .animate-slide-in {
      animation: slide-in 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    }
  `]
})
export class PhToastComponent {
    constructor(public toastService: PhToastService) { }

    getClasses(type: PhToastType): string {
        const map: Record<PhToastType, string> = {
            success: 'bg-emerald-900/90 border-emerald-500/50 shadow-emerald-900/20 text-emerald-50',
            error: 'bg-red-900/90 border-red-500/50 shadow-red-900/20 text-red-50',
            warning: 'bg-amber-900/90 border-amber-500/50 shadow-amber-900/20 text-amber-50',
            info: 'bg-blue-900/90 border-blue-500/50 shadow-blue-900/20 text-blue-50',
        };
        return map[type];
    }

    getIconBgClasses(type: PhToastType): string {
        // Backgrounds for the icon circle
        const map: Record<PhToastType, string> = {
            success: 'bg-emerald-500 text-emerald-300',
            error: 'bg-red-500 text-red-300',
            warning: 'bg-amber-500 text-amber-300',
            info: 'bg-blue-500 text-blue-300',
        };
        return map[type];
    }

    getIcon(type: PhToastType): string {
        const map: Record<PhToastType, string> = {
            success: '✓', // Or specific SVG in template
            error: '✕',
            warning: '!', // Or ⚠️
            info: 'i',
        };
        return map[type];
    }
}
