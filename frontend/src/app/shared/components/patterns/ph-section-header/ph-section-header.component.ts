import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type SectionHeaderSize = 'sm' | 'md' | 'lg' | 'xl';
export type SectionHeaderAlign = 'left' | 'center' | 'right';

@Component({
  selector: 'ph-section-header',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [ngClass]="containerClasses">
      <!-- Left Side: Title & Description -->
      <div [ngClass]="textContainerClasses">
        <!-- Eyebrow/Label -->
        @if (eyebrow()) {
          <span [ngClass]="eyebrowClasses">{{ eyebrow() }}</span>
        }

        <!-- Title -->
        <div class="flex items-center gap-3">
          @if (icon()) {
            <span [ngClass]="iconClasses">{{ icon() }}</span>
          }
          <h2 [ngClass]="titleClasses">
            @if (gradient()) {
              <span class="bg-gradient-brand bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-shift">
                {{ title() }}
              </span>
            } @else {
              {{ title() }}
            }
          </h2>
          @if (badge()) {
            <span [ngClass]="badgeClasses">{{ badge() }}</span>
          }
        </div>

        <!-- Description -->
        @if (description()) {
          <p [ngClass]="descriptionClasses">{{ description() }}</p>
        }

        <!-- Custom content slot -->
        <ng-content select="[description]"></ng-content>
      </div>

      <!-- Right Side: Actions -->
      <div [ngClass]="actionsContainerClasses">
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

        @if (secondaryLabel()) {
          <button
            type="button"
            [ngClass]="secondaryButtonClasses"
            (click)="secondaryClick.emit()"
          >
            {{ secondaryLabel() }}
          </button>
        }

        <!-- Custom actions slot -->
        <ng-content select="[actions]"></ng-content>
      </div>
    </div>

    <!-- Divider -->
    @if (divider()) {
      <div [ngClass]="dividerClasses"></div>
    }
  `,
  styles: [`
    :host {
      display: block;
    }

    .bg-gradient-brand {
      background-image: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 35%, #06b6d4 65%, #10b981 100%);
    }
  `]
})
export class PhSectionHeaderComponent {
  // Inputs
  title = input.required<string>();
  description = input<string>('');
  eyebrow = input<string>('');
  icon = input<string>('');
  badge = input<string>('');
  size = input<SectionHeaderSize>('md');
  align = input<SectionHeaderAlign>('left');
  gradient = input<boolean>(false);
  divider = input<boolean>(false);
  actionLabel = input<string>('');
  actionIcon = input<string>('');
  secondaryLabel = input<string>('');

  // Outputs
  actionClick = output<void>();
  secondaryClick = output<void>();

  get containerClasses(): string {
    const base = 'flex flex-wrap gap-4';

    const aligns: Record<SectionHeaderAlign, string> = {
      left: 'justify-between items-start',
      center: 'flex-col items-center text-center',
      right: 'flex-row-reverse justify-between items-start'
    };

    return `${base} ${aligns[this.align()]}`;
  }

  get textContainerClasses(): string {
    const aligns: Record<SectionHeaderAlign, string> = {
      left: '',
      center: 'flex flex-col items-center',
      right: 'text-right'
    };

    return `flex flex-col gap-1 ${aligns[this.align()]}`;
  }

  get eyebrowClasses(): string {
    const sizes: Record<SectionHeaderSize, string> = {
      sm: 'text-[10px]',
      md: 'text-xs',
      lg: 'text-xs',
      xl: 'text-sm'
    };

    return `uppercase tracking-wider font-semibold text-primary-400 ${sizes[this.size()]}`;
  }

  get iconClasses(): string {
    const sizes: Record<SectionHeaderSize, string> = {
      sm: 'text-base',
      md: 'text-lg',
      lg: 'text-xl',
      xl: 'text-2xl'
    };

    return sizes[this.size()];
  }

  get titleClasses(): string {
    const sizes: Record<SectionHeaderSize, string> = {
      sm: 'text-base',
      md: 'text-lg',
      lg: 'text-xl',
      xl: 'text-2xl'
    };

    return `font-bold text-slate-100 ${sizes[this.size()]}`;
  }

  get badgeClasses(): string {
    return 'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary-500/20 text-primary-400';
  }

  get descriptionClasses(): string {
    const sizes: Record<SectionHeaderSize, string> = {
      sm: 'text-xs max-w-md',
      md: 'text-sm max-w-lg',
      lg: 'text-sm max-w-xl',
      xl: 'text-base max-w-2xl'
    };

    return `text-slate-400 mt-1 ${sizes[this.size()]}`;
  }

  get actionsContainerClasses(): string {
    const aligns: Record<SectionHeaderAlign, string> = {
      left: '',
      center: 'mt-4',
      right: ''
    };

    return `flex items-center gap-3 flex-shrink-0 ${aligns[this.align()]}`;
  }

  get actionButtonClasses(): string {
    const sizes: Record<SectionHeaderSize, string> = {
      sm: 'px-3 py-1.5 text-xs',
      md: 'px-4 py-2 text-sm',
      lg: 'px-4 py-2 text-sm',
      xl: 'px-5 py-2.5 text-base'
    };

    return `inline-flex items-center justify-center font-medium rounded-lg bg-primary-600 hover:bg-primary-700 text-white transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-slate-900 ${sizes[this.size()]}`;
  }

  get secondaryButtonClasses(): string {
    const sizes: Record<SectionHeaderSize, string> = {
      sm: 'px-3 py-1.5 text-xs',
      md: 'px-4 py-2 text-sm',
      lg: 'px-4 py-2 text-sm',
      xl: 'px-5 py-2.5 text-base'
    };

    return `inline-flex items-center justify-center font-medium rounded-lg border border-slate-600 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors ${sizes[this.size()]}`;
  }

  get dividerClasses(): string {
    const sizes: Record<SectionHeaderSize, string> = {
      sm: 'mt-3',
      md: 'mt-4',
      lg: 'mt-5',
      xl: 'mt-6'
    };

    return `h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent ${sizes[this.size()]}`;
  }
}
