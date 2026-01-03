import { ChangeDetectionStrategy, Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export type GlassCardVariant = 'default' | 'hover' | 'elevated' | 'gradient-border';
export type GlassCardPadding = 'none' | 'sm' | 'md' | 'lg' | 'xl';
export type GlassCardRounded = 'lg' | 'xl' | '2xl' | '3xl';
export type GlassCardAccentColor = 'violet' | 'blue' | 'cyan' | 'green' | 'orange' | 'pink';

@Component({
  selector: 'app-glass-card',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [ngClass]="cardClasses()" [class.cursor-pointer]="clickable()">
      @if (accentBorder()) {
        <div
          class="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl"
          [style.background]="accentColorValue()"
        ></div>
      }

      @if (headerContent()) {
        <div class="flex items-center justify-between mb-4">
          <ng-content select="[card-header]"></ng-content>
        </div>
      }

      <ng-content></ng-content>

      @if (footerContent()) {
        <div class="mt-4 pt-4 border-t border-slate-700/50">
          <ng-content select="[card-footer]"></ng-content>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }

    .glass-card-base {
      background: linear-gradient(145deg, rgba(30, 41, 59, 0.5) 0%, rgba(15, 23, 42, 0.7) 100%);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(148, 163, 184, 0.08);
      position: relative;
      overflow: hidden;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .glass-card-base::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
      opacity: 0;
      transition: opacity 0.4s;
    }

    .variant-hover:hover {
      border-color: rgba(59, 130, 246, 0.4);
      box-shadow: 0 20px 60px -15px rgba(59, 130, 246, 0.2), 0 0 0 1px rgba(59, 130, 246, 0.1);
      transform: translateY(-4px);
    }

    .variant-hover:hover::before {
      opacity: 1;
    }

    .variant-elevated {
      box-shadow: 0 10px 40px -10px rgba(0, 0, 0, 0.5);
    }

    .variant-gradient-border {
      background: #0f172a;
    }

    .variant-gradient-border::after {
      content: '';
      position: absolute;
      inset: -2px;
      border-radius: inherit;
      background: linear-gradient(135deg, #8b5cf6, #3b82f6, #06b6d4, #10b981);
      background-size: 200% 200%;
      animation: gradientShift 4s ease infinite;
      z-index: -1;
      filter: blur(2px);
      opacity: 0.8;
    }

    @keyframes gradientShift {
      0%, 100% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
    }
  `],
})
export class GlassCardComponent {
  // Signal inputs
  variant = input<GlassCardVariant>('default');
  padding = input<GlassCardPadding>('md');
  rounded = input<GlassCardRounded>('2xl');
  accentColor = input<GlassCardAccentColor>('blue');
  accentBorder = input<boolean>(false);
  clickable = input<boolean>(false);
  headerContent = input<boolean>(false);
  footerContent = input<boolean>(false);
  noPadding = input<boolean>(false);

  private readonly accentColors: Record<GlassCardAccentColor, string> = {
    violet: '#8b5cf6',
    blue: '#3b82f6',
    cyan: '#06b6d4',
    green: '#10b981',
    orange: '#f97316',
    pink: '#ec4899',
  };

  // Computed values
  accentColorValue = computed(() => {
    return this.accentColors[this.accentColor()];
  });

  cardClasses = computed(() => {
    const base = 'glass-card-base card-base';

    const paddings: Record<GlassCardPadding, string> = {
      none: '',
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8',
      xl: 'p-10',
    };

    // Support noPadding shorthand
    const effectivePadding = this.noPadding() ? 'none' : this.padding();

    const roundeds: Record<GlassCardRounded, string> = {
      lg: 'rounded-lg',
      xl: 'rounded-xl',
      '2xl': 'rounded-2xl',
      '3xl': 'rounded-3xl',
    };

    const variants: Record<GlassCardVariant, string> = {
      default: '',
      hover: 'variant-hover',
      elevated: 'variant-elevated',
      'gradient-border': 'variant-gradient-border',
    };

    return `${base} ${paddings[effectivePadding]} ${roundeds[this.rounded()]} ${variants[this.variant()]}`;
  });
}
