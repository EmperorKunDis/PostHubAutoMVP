
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'ph-skeleton',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div
      class="animate-pulse bg-slate-700/50 rounded"
      [ngClass]="getClasses()"
      [style.width]="width()"
      [style.height]="height()"
    ></div>
  `,
})
export class PhSkeletonComponent {
    width = input<string>('100%');
    height = input<string>('1rem');
    variant = input<'text' | 'circular' | 'rectangular'>('text');

    getClasses(): string {
        switch (this.variant()) {
            case 'circular': return 'rounded-full';
            case 'rectangular': return 'rounded-lg';
            default: return 'rounded';
        }
    }
}
