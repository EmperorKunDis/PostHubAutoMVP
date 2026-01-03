import { ChangeDetectionStrategy, Component, input, signal, output, ElementRef, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface PhDropdownItem {
    id: string;
    label: string;
    icon?: string;
    variant?: 'default' | 'danger';
    disabled?: boolean;
}

@Component({
    selector: 'ph-dropdown-menu',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="relative inline-block text-left" #dropdown>
      <button type="button" (click)="toggle()" (keydown.enter)="toggle()" (keydown.space)="toggle()" class="inline-flex items-center">
        <ng-content select="[trigger]"></ng-content>
        @if (!hasTriggerContent) {
           <span class="p-1 rounded-full hover:bg-slate-700/50 text-slate-400 hover:text-white transition-colors">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>
           </span>
        }
      </button>

      @if (isOpen()) {
        <div 
           class="absolute right-0 mt-2 w-56 origin-top-right rounded-xl bg-slate-800 border border-slate-700 shadow-2xl ring-1 ring-black ring-opacity-5 focus:outline-none z-50 animate-scale-in transform"
           role="menu"
        >
          <div class="p-1">
             <ng-content></ng-content>
             
             <!-- Items Data Driven -->
             @for (item of items(); track item.id) {
               <button
                 class="group flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors"
                 [class.text-red-400]="item.variant === 'danger'"
                 [class.text-slate-300]="item.variant !== 'danger'"
                 [class.opacity-50]="item.disabled"
                 [class.cursor-not-allowed]="item.disabled"
                 [ngClass]="{
                   'hover:bg-red-900/20': item.variant === 'danger',
                   'hover:bg-slate-700/50': item.variant !== 'danger' && !item.disabled,
                   'hover:text-white': item.variant !== 'danger' && !item.disabled
                 }"
                 [disabled]="item.disabled"
                 (click)="onItemClick(item)"
               >
                 @if (item.icon) {
                   <span [innerHTML]="item.icon" class="w-4 h-4 opacity-70"></span>
                 }
                 {{ item.label }}
               </button>
             }
          </div>
        </div>
      }
    </div>
  `,
    styles: [`
    .animate-scale-in { animation: scaleIn 0.1s ease-out; }
    @keyframes scaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
  `]
})
export class PhDropdownMenuComponent {
    // Signal inputs
    readonly items = input<PhDropdownItem[]>([]);

    // Signal outputs
    readonly itemClicked = output<PhDropdownItem>();

    // Inject dependencies
    private readonly elementRef = inject(ElementRef);

    // Internal state
    readonly isOpen = signal(false);
    hasTriggerContent = false; // logic would check content items in real implementation

    @HostListener('document:click', ['$event'])
    onDocumentClick(event: MouseEvent): void {
        if (!this.elementRef.nativeElement.contains(event.target)) {
            this.isOpen.set(false);
        }
    }

    toggle(): void {
        this.isOpen.update(v => !v);
    }

    onItemClick(item: PhDropdownItem): void {
        if (item.disabled) return;
        this.isOpen.set(false);
        this.itemClicked.emit(item);
    }
}
