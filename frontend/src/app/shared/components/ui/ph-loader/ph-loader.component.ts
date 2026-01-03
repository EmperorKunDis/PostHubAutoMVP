
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type PhLoaderSize = 'sm' | 'md' | 'lg' | 'xl';
export type PhLoaderVariant = 'spinner' | 'dots' | 'pulse';

@Component({
    selector: 'ph-loader',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="flex flex-col items-center justify-center gap-3" [class.inline-flex]="inline()">
      
      @if (variant() === 'spinner') {
        <svg
          class="animate-spin text-brand-blue"
          [ngClass]="getSizeClasses()"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      }
      
      @if (variant() === 'dots') {
        <div class="flex space-x-1">
          <div class="w-2 h-2 bg-brand-blue rounded-full animate-bounce" [style.animation-delay]="'0s'"></div>
          <div class="w-2 h-2 bg-brand-blue rounded-full animate-bounce" [style.animation-delay]="'0.1s'"></div>
          <div class="w-2 h-2 bg-brand-blue rounded-full animate-bounce" [style.animation-delay]="'0.2s'"></div>
        </div>
      }

      @if (label()) {
        <p class="text-sm font-medium text-slate-400 animate-pulse">{{ label() }}</p>
      }
    </div>
  `,
})
export class PhLoaderComponent {
    size = input<PhLoaderSize>('md');
    variant = input<PhLoaderVariant>('spinner');
    label = input<string>();
    inline = input(false);

    getSizeClasses(): string {
        const map: Record<PhLoaderSize, string> = {
            sm: 'h-4 w-4',
            md: 'h-8 w-8',
            lg: 'h-12 w-12',
            xl: 'h-16 w-16',
        };
        return map[this.size()];
    }
}
