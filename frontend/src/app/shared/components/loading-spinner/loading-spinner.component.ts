import { ChangeDetectionStrategy, Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export type SpinnerSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="flex flex-col items-center justify-center"
      [class.py-12]="!inline()"
    >
      <div
        class="animate-spin rounded-full border-t-2 border-b-2 border-primary-500"
        [ngClass]="sizeClasses()"
      ></div>
      @if (message() && !inline()) {
        <p class="mt-4 text-secondary-400">{{ message() }}</p>
      }
    </div>
  `,
})
export class LoadingSpinnerComponent {
  // Signal inputs
  size = input<SpinnerSize>('md');
  message = input<string>('');
  inline = input<boolean>(false);

  // Computed classes
  sizeClasses = computed(() => {
    const sizes: Record<SpinnerSize, string> = {
      sm: 'w-5 h-5',
      md: 'w-8 h-8',
      lg: 'w-12 h-12',
    };
    return sizes[this.size()];
  });
}
