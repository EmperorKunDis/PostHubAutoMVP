
import { ChangeDetectionStrategy, Component, input, output, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';

@Component({
    selector: 'ph-modal',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    @if (isOpen()) {
      <div 
        class="fixed inset-0 z-50 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        (keydown.escape)="onEscape()"
      >
        <!-- Backdrop -->
        <div
          class="fixed inset-0 bg-slate-900/80 backdrop-blur-sm transition-opacity"
          (click)="onBackdropClick()"
          (keydown.escape)="onEscape()"
          aria-hidden="true"
        ></div>

        <!-- Panel -->
        <div class="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
          <div
            class="relative transform overflow-hidden rounded-2xl bg-slate-800 border border-slate-700 text-left shadow-2xl transition-all sm:my-8 px-6 py-6"
            [class]="sizeClasses()"
          >
            <!-- Header -->
            <div class="flex items-center justify-between mb-5">
              @if (title()) {
                <h3 class="text-lg font-bold leading-6 text-white">{{ title() }}</h3>
              }
              
              @if (showClose()) {
                <button
                  type="button"
                  class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-700 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  (click)="close()"
                >
                  <span class="sr-only">Close</span>
                  <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
                  </svg>
                </button>
              }
            </div>

            <!-- Content -->
            <div class="mt-2 text-sm text-slate-300">
              <ng-content></ng-content>
            </div>

            <!-- Footer -->
            @if (showFooter()) {
              <div class="mt-6 flex flex-col sm:flex-row-reverse gap-3 sm:gap-2 border-t border-slate-700/50 pt-5">
                 <!-- Projection for footer buttons -->
                 <ng-content select="[footer]"></ng-content>
              </div>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class PhModalComponent {
    isOpen = input.required<boolean>();
    title = input<string>();
    size = input<ModalSize>('md');
    showClose = input(true);
    closeOnBackdrop = input(true);
    showFooter = input(false);

    closeEvent = output<void>();

    sizeClasses = computed(() => {
        const map: Record<ModalSize, string> = {
            sm: 'sm:w-full sm:max-w-sm',
            md: 'sm:w-full sm:max-w-md',
            lg: 'sm:w-full sm:max-w-lg',
            xl: 'sm:w-full sm:max-w-xl',
            '2xl': 'sm:w-full sm:max-w-2xl',
            full: 'sm:w-full sm:max-w-screen-xl',
        };
        return map[this.size()] || map['md'];
    });

    close() {
        this.closeEvent.emit();
    }

    onBackdropClick() {
        if (this.closeOnBackdrop()) {
            this.close();
        }
    }

    onEscape() {
        if (this.closeOnBackdrop()) {
            this.close();
        }
    }
}
