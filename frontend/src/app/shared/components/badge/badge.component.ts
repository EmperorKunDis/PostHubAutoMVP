import { ChangeDetectionStrategy, Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export type BadgeVariant =
  | 'default'
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

export type BadgeSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-badge',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span [ngClass]="badgeClasses()">
      @if (dot()) {
        <span class="rounded-full mr-1.5" [ngClass]="dotClasses()"></span>
      }
      <ng-content></ng-content>
    </span>
  `,
})
export class BadgeComponent {
  // Signal inputs
  variant = input<BadgeVariant>('default');
  size = input<BadgeSize>('md');
  dot = input<boolean>(false);

  // Computed classes
  badgeClasses = computed(() => {
    const base = 'badge-base inline-flex items-center rounded-full font-medium';

    const variants: Record<BadgeVariant, string> = {
      default: 'bg-secondary-700 text-secondary-300',
      primary: 'bg-primary-500/20 text-primary-400',
      success: 'bg-success-500/20 text-success-400',
      warning: 'bg-warning-500/20 text-warning-400',
      danger: 'bg-danger-500/20 text-danger-400',
      info: 'bg-info-500/20 text-info-400',
    };

    const sizes: Record<BadgeSize, string> = {
      sm: 'px-2 py-0.5 text-[10px]',
      md: 'px-2.5 py-0.5 text-xs',
      lg: 'px-3 py-1 text-sm',
    };

    return `${base} ${variants[this.variant()]} ${sizes[this.size()]}`;
  });

  dotClasses = computed(() => {
    const variants: Record<BadgeVariant, string> = {
      default: 'bg-secondary-400',
      primary: 'bg-primary-400',
      success: 'bg-success-400',
      warning: 'bg-warning-400',
      danger: 'bg-danger-400',
      info: 'bg-info-400',
    };

    const sizes: Record<BadgeSize, string> = {
      sm: 'w-1 h-1',
      md: 'w-1.5 h-1.5',
      lg: 'w-2 h-2',
    };

    return `${variants[this.variant()]} ${sizes[this.size()]}`;
  });
}
