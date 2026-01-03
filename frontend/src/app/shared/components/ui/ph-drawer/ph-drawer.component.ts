
import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'ph-drawer',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    @if (isOpen()) {
      <div
        class="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm transition-opacity"
        (click)="close()"
        (keydown.escape)="close()"
        role="dialog"
        aria-modal="true"
        tabindex="-1"
      >
        <div
          class="fixed inset-y-0 right-0 z-[101] w-full max-w-md bg-slate-900 border-l border-slate-700 shadow-2xl transform transition-transform duration-300 ease-in-out"
          [class.translate-x-0]="isOpen()"
          [class.translate-x-full]="!isOpen()"
          role="document"
        >
          <div class="h-full flex flex-col">
            <!-- Header -->
            <div class="px-6 py-4 border-b border-slate-700 flex items-center justify-between bg-slate-800/50">
               <h2 class="text-lg font-semibold text-white">{{ title() }}</h2>
               <button (click)="close()" class="text-slate-400 hover:text-white transition-colors p-1 rounded-md hover:bg-slate-700">
                 <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
               </button>
            </div>
            
            <!-- Body -->
            <div class="flex-1 overflow-y-auto px-6 py-4">
              <ng-content></ng-content>
            </div>
            
            <!-- Footer -->
            @if (hasFooter) {
              <div class="px-6 py-4 border-t border-slate-700 bg-slate-800/30">
                 <ng-content select="[drawer-footer]"></ng-content>
              </div>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class PhDrawerComponent {
    title = input('');
    isOpen = signal(false);
    hasFooter = true; // simplified check

    closeEvent = output<void>();

    open() {
        this.isOpen.set(true);
        document.body.style.overflow = 'hidden';
    }

    close() {
        this.isOpen.set(false);
        document.body.style.overflow = '';
        this.closeEvent.emit();
    }
}
