import { ChangeDetectionStrategy, Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export type SkeletonVariant = 'text' | 'circular' | 'rectangular' | 'card' | 'avatar';

@Component({
  selector: 'app-skeleton-loader',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (variant()) {
      @case ('text') {
        <div class="space-y-2">
          @for (line of linesArray(); track $index) {
            <div
              class="skeleton-shimmer h-4 rounded-md"
              [style.width]="$index === linesArray().length - 1 && lines() > 1 ? '75%' : computedWidth()"
              [style.height]="computedHeight()"
            ></div>
          }
        </div>
      }
      @case ('circular') {
        <div
          class="skeleton-shimmer rounded-full"
          [style.width]="computedWidth()"
          [style.height]="computedHeight()"
        ></div>
      }
      @case ('avatar') {
        <div
          class="skeleton-shimmer rounded-full"
          [style.width]="computedWidth()"
          [style.height]="computedHeight()"
        ></div>
      }
      @case ('rectangular') {
        <div
          class="skeleton-shimmer rounded-xl"
          [style.width]="computedWidth()"
          [style.height]="computedHeight()"
        ></div>
      }
      @case ('card') {
        <div
          class="skeleton-shimmer rounded-2xl"
          [style.width]="computedWidth()"
          [style.height]="computedHeight()"
        ></div>
      }
    }
  `,
  styles: [`
    :host { display: block; }

    .skeleton-shimmer {
      background: linear-gradient(
        90deg,
        rgba(30, 41, 59, 0.5) 25%,
        rgba(51, 65, 85, 0.5) 50%,
        rgba(30, 41, 59, 0.5) 75%
      );
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
    }

    @keyframes shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
  `],
})
export class SkeletonLoaderComponent {
  // Signal inputs
  variant = input<SkeletonVariant>('text');
  width = input<string | number | undefined>(undefined);
  height = input<string | number | undefined>(undefined);
  lines = input<number>(1);

  // Computed values
  computedWidth = computed(() => {
    const widthValue = this.width();
    if (widthValue === undefined) return '100%';
    return typeof widthValue === 'number' ? `${widthValue}px` : widthValue;
  });

  computedHeight = computed(() => {
    const heightValue = this.height();
    if (heightValue === undefined) return '16px';
    return typeof heightValue === 'number' ? `${heightValue}px` : heightValue;
  });

  linesArray = computed(() => {
    return Array.from({ length: this.lines() }, (_, i) => i);
  });
}
