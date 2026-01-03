import { ChangeDetectionStrategy, Component, input, output, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      tabindex="-1"
      (click)="onBackdropClick($event)"
      (keydown.escape)="onEscapeKey()"
    >
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>

      <!-- Modal -->
      <div
        class="relative bg-secondary-800 rounded-xl shadow-2xl border border-secondary-700 w-full"
        [ngClass]="sizeClasses()"
        role="document"
      >
        <!-- Header -->
        @if (showHeader()) {
          <div class="flex items-center justify-between px-6 py-4 border-b border-secondary-700">
            <h2 class="text-xl font-bold text-white">{{ title() }}</h2>
            @if (showCloseButton()) {
              <button
                (click)="closed.emit()"
                class="p-2 text-secondary-400 hover:text-white hover:bg-secondary-700 rounded-lg transition-colors"
              >
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            }
          </div>
        }

        <!-- Content -->
        <div class="p-6">
          <ng-content></ng-content>
        </div>

        <!-- Footer -->
        @if (showFooter()) {
          <div class="px-6 py-4 border-t border-secondary-700 flex justify-end gap-3">
            <ng-content select="[modal-footer]"></ng-content>
          </div>
        }
      </div>
    </div>
  `,
})
export class ModalComponent {
  // Signal inputs
  title = input<string>('');
  size = input<ModalSize>('md');
  showHeader = input<boolean>(true);
  showFooter = input<boolean>(false);
  showCloseButton = input<boolean>(true);
  closeOnBackdrop = input<boolean>(true);

  // Signal outputs
  closed = output<void>();

  // Computed classes
  sizeClasses = computed(() => {
    const sizes: Record<ModalSize, string> = {
      sm: 'max-w-sm',
      md: 'max-w-md',
      lg: 'max-w-lg',
      xl: 'max-w-xl',
      full: 'max-w-4xl',
    };
    return sizes[this.size()];
  });

  onBackdropClick(event: MouseEvent): void {
    if (this.closeOnBackdrop() && event.target === event.currentTarget) {
      this.closed.emit();
    }
  }

  onEscapeKey(): void {
    if (this.closeOnBackdrop()) {
      this.closed.emit();
    }
  }
}
