import { ChangeDetectionStrategy, Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export type FeatureCardVariant = 'default' | 'horizontal' | 'compact';
export type FeatureCardAccentColor = 'violet' | 'blue' | 'cyan' | 'green' | 'orange' | 'pink' | 'amber';

@Component({
  selector: 'ph-feature-card',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [ngClass]="cardClasses()">
      @if (variant() === 'horizontal') {
        <div class="flex items-start gap-4">
          <div [ngClass]="iconContainerClasses()">
            <ng-content select="[feature-icon]"></ng-content>
          </div>
          <div class="flex-1">
            <h3 class="text-lg font-semibold text-white mb-1">{{ title() }}</h3>
            @if (description()) {
              <p class="text-sm text-slate-400 leading-relaxed">{{ description() }}</p>
            }
            <ng-content></ng-content>
          </div>
        </div>
      } @else if (variant() === 'compact') {
        <div class="flex items-center gap-3">
          <div [ngClass]="iconContainerClasses()">
            <ng-content select="[feature-icon]"></ng-content>
          </div>
          <div class="flex-1 min-w-0">
            <h3 class="text-base font-medium text-white truncate">{{ title() }}</h3>
            @if (description()) {
              <p class="text-xs text-slate-400 truncate">{{ description() }}</p>
            }
          </div>
          @if (showArrow()) {
            <svg class="w-5 h-5 text-slate-500 group-hover:text-slate-300 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
            </svg>
          }
        </div>
      } @else {
        <div [ngClass]="iconContainerClasses()" class="mb-4">
          <ng-content select="[feature-icon]"></ng-content>
        </div>
        <h3 class="text-xl font-semibold text-white mb-2">{{ title() }}</h3>
        @if (description()) {
          <p class="text-slate-400 leading-relaxed">{{ description() }}</p>
        }
        <ng-content></ng-content>
        @if (showLink()) {
          <div class="mt-4 pt-4 border-t border-slate-700/50">
            <a [href]="linkHref()" class="inline-flex items-center gap-2 text-sm font-medium transition-colors" [ngClass]="linkClasses()">
              {{ linkText() }}
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
              </svg>
            </a>
          </div>
        }
      }

      @if (badge()) {
        <div class="absolute top-4 right-4">
          <span [ngClass]="badgeClasses()">{{ badge() }}</span>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }

    .ph-feature-card-base {
      background: linear-gradient(145deg, rgba(30, 41, 59, 0.5) 0%, rgba(15, 23, 42, 0.7) 100%);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(148, 163, 184, 0.08);
      position: relative;
      overflow: hidden;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .ph-feature-card-base::before {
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

    .ph-feature-card-base:hover {
      border-color: rgba(59, 130, 246, 0.3);
      transform: translateY(-4px);
      box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.3);
    }

    .ph-feature-card-base:hover::before {
      opacity: 1;
    }

    .icon-glow {
      position: relative;
    }

    .icon-glow::after {
      content: '';
      position: absolute;
      inset: -4px;
      border-radius: inherit;
      background: inherit;
      filter: blur(12px);
      opacity: 0.4;
      z-index: -1;
    }
  `],
})
export class PhFeatureCardComponent {
  title = input.required<string>();
  description = input<string>('');
  variant = input<FeatureCardVariant>('default');
  accentColor = input<FeatureCardAccentColor>('blue');
  clickable = input(false);
  showArrow = input(false);
  showLink = input(false);
  linkText = input<string>('Learn more');
  linkHref = input<string>('#');
  badge = input<string>('');
  iconGlow = input(false);

  private readonly accentColors: Record<FeatureCardAccentColor, { bg: string; text: string; border: string }> = {
    violet: { bg: 'bg-violet-500/20', text: 'text-violet-400', border: 'border-violet-500/30' },
    blue: { bg: 'bg-blue-500/20', text: 'text-blue-400', border: 'border-blue-500/30' },
    cyan: { bg: 'bg-cyan-500/20', text: 'text-cyan-400', border: 'border-cyan-500/30' },
    green: { bg: 'bg-green-500/20', text: 'text-green-400', border: 'border-green-500/30' },
    orange: { bg: 'bg-orange-500/20', text: 'text-orange-400', border: 'border-orange-500/30' },
    pink: { bg: 'bg-pink-500/20', text: 'text-pink-400', border: 'border-pink-500/30' },
    amber: { bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/30' },
  };

  cardClasses = computed(() => {
    const base = 'ph-feature-card-base rounded-2xl group';
    const paddings: Record<FeatureCardVariant, string> = {
      default: 'p-6',
      horizontal: 'p-5',
      compact: 'p-4',
    };
    const clickableClass = this.clickable() ? 'cursor-pointer' : '';
    return `${base} ${paddings[this.variant()]} ${clickableClass}`;
  });

  iconContainerClasses = computed(() => {
    const accent = this.accentColors[this.accentColor()];
    const sizes: Record<FeatureCardVariant, string> = {
      default: 'w-14 h-14 rounded-xl',
      horizontal: 'w-12 h-12 rounded-xl',
      compact: 'w-10 h-10 rounded-lg',
    };
    const glowClass = this.iconGlow() ? 'icon-glow' : '';
    return `${sizes[this.variant()]} ${accent.bg} ${accent.text} flex items-center justify-center ${glowClass}`;
  });

  linkClasses = computed(() => {
    const accent = this.accentColors[this.accentColor()];
    return `${accent.text} hover:text-white`;
  });

  badgeClasses = computed(() => {
    const accent = this.accentColors[this.accentColor()];
    return `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${accent.bg} ${accent.text}`;
  });
}
