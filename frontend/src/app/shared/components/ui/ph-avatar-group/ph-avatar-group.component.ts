
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'ph-avatar-group',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="flex items-center -space-x-2 overflow-hidden">
      @for (src of images(); track $index) {
        @if ($index < limit()) {
          <img
            class="inline-block rounded-full ring-2 ring-slate-900 object-cover"
            [ngClass]="getSizeClasses()"
            [src]="src"
            alt="Avatar"
          />
        }
      }
      
      @if (remainingCount() > 0) {
        <div 
          class="flex items-center justify-center rounded-full ring-2 ring-slate-900 bg-slate-700 text-slate-300 font-medium text-xs z-10"
          [ngClass]="getSizeClasses()"
        >
          +{{ remainingCount() }}
        </div>
      }
    </div>
  `,
})
export class PhAvatarGroupComponent {
    images = input.required<string[]>();
    limit = input(3);
    size = input<'sm' | 'md' | 'lg'>('md');

    remainingCount() {
        return Math.max(0, this.images().length - this.limit());
    }

    getSizeClasses() {
        switch (this.size()) {
            case 'sm': return 'h-6 w-6';
            case 'lg': return 'h-10 w-10';
            default: return 'h-8 w-8';
        }
    }
}
