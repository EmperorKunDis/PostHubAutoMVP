import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type EmptyStateSize = 'sm' | 'md' | 'lg';
export type EmptyStateVariant = 'default' | 'subtle' | 'card';

@Component({
  selector: 'ph-empty-state',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [ngClass]="containerClasses">
      <!-- Icon -->
      @if (icon()) {
        <div [ngClass]="iconContainerClasses">
          <span [ngClass]="iconClasses">{{ icon() }}</span>
        </div>
      } @else if (showDefaultIcon()) {
        <div [ngClass]="iconContainerClasses">
          <svg [ngClass]="svgClasses" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m6 4.125l2.25 2.25m0 0l2.25 2.25M12 13.875l2.25-2.25M12 13.875l-2.25 2.25M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
          </svg>
        </div>
      }

      <!-- Custom Icon Slot -->
      <ng-content select="[icon]"></ng-content>

      <!-- Title -->
      @if (title()) {
        <h3 [ngClass]="titleClasses">{{ title() }}</h3>
      }

      <!-- Description -->
      @if (description()) {
        <p [ngClass]="descriptionClasses">{{ description() }}</p>
      }

      <!-- Custom Content Slot -->
      <ng-content select="[content]"></ng-content>

      <!-- Action Button -->
      @if (actionLabel()) {
        <button
          type="button"
          [ngClass]="actionButtonClasses"
          (click)="actionClick.emit()"
        >
          @if (actionIcon()) {
            <span class="mr-2">{{ actionIcon() }}</span>
          }
          {{ actionLabel() }}
        </button>
      }

      <!-- Secondary Action -->
      @if (secondaryLabel()) {
        <button
          type="button"
          [ngClass]="secondaryButtonClasses"
          (click)="secondaryClick.emit()"
        >
          {{ secondaryLabel() }}
        </button>
      }

      <!-- Custom Actions Slot -->
      <ng-content select="[actions]"></ng-content>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class PhEmptyStateComponent {
  // Inputs
  title = input<string>('');
  description = input<string>('');
  icon = input<string>('');
  showDefaultIcon = input<boolean>(true);
  size = input<EmptyStateSize>('md');
  variant = input<EmptyStateVariant>('default');
  actionLabel = input<string>('');
  actionIcon = input<string>('');
  secondaryLabel = input<string>('');

  // Outputs
  actionClick = output<void>();
  secondaryClick = output<void>();

  get containerClasses(): string {
    const base = 'flex flex-col items-center justify-center text-center';

    const variants: Record<EmptyStateVariant, string> = {
      default: '',
      subtle: 'opacity-80',
      card: 'bg-slate-800/50 border border-slate-700/50 rounded-xl backdrop-blur-sm'
    };

    const sizes: Record<EmptyStateSize, string> = {
      sm: 'py-6 px-4 gap-2',
      md: 'py-10 px-6 gap-3',
      lg: 'py-16 px-8 gap-4'
    };

    return `${base} ${variants[this.variant()]} ${sizes[this.size()]}`;
  }

  get iconContainerClasses(): string {
    const sizes: Record<EmptyStateSize, string> = {
      sm: 'w-10 h-10 mb-2',
      md: 'w-14 h-14 mb-3',
      lg: 'w-20 h-20 mb-4'
    };

    return `flex items-center justify-center rounded-full bg-gradient-to-br from-slate-700/50 to-slate-800/50 border border-slate-600/30 ${sizes[this.size()]}`;
  }

  get iconClasses(): string {
    const sizes: Record<EmptyStateSize, string> = {
      sm: 'text-lg',
      md: 'text-2xl',
      lg: 'text-4xl'
    };

    return `${sizes[this.size()]}`;
  }

  get svgClasses(): string {
    const sizes: Record<EmptyStateSize, string> = {
      sm: 'w-5 h-5',
      md: 'w-7 h-7',
      lg: 'w-10 h-10'
    };

    return `${sizes[this.size()]} text-slate-400`;
  }

  get titleClasses(): string {
    const sizes: Record<EmptyStateSize, string> = {
      sm: 'text-sm',
      md: 'text-base',
      lg: 'text-lg'
    };

    return `font-semibold text-slate-200 ${sizes[this.size()]}`;
  }

  get descriptionClasses(): string {
    const sizes: Record<EmptyStateSize, string> = {
      sm: 'text-xs max-w-xs',
      md: 'text-sm max-w-sm',
      lg: 'text-base max-w-md'
    };

    return `text-slate-400 ${sizes[this.size()]}`;
  }

  get actionButtonClasses(): string {
    const sizes: Record<EmptyStateSize, string> = {
      sm: 'px-3 py-1.5 text-xs mt-3',
      md: 'px-4 py-2 text-sm mt-4',
      lg: 'px-6 py-3 text-base mt-6'
    };

    return `inline-flex items-center justify-center font-medium rounded-lg bg-primary-600 hover:bg-primary-700 text-white transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-slate-900 ${sizes[this.size()]}`;
  }

  get secondaryButtonClasses(): string {
    const sizes: Record<EmptyStateSize, string> = {
      sm: 'px-3 py-1.5 text-xs mt-2',
      md: 'px-4 py-2 text-sm mt-3',
      lg: 'px-6 py-3 text-base mt-4'
    };

    return `inline-flex items-center justify-center font-medium text-slate-400 hover:text-slate-200 transition-colors ${sizes[this.size()]}`;
  }
}
