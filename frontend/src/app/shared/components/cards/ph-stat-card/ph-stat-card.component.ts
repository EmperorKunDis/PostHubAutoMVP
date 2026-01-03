import { ChangeDetectionStrategy, Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export type StatCardVariant = 'default' | 'gradient' | 'outline';
export type TrendDirection = 'up' | 'down' | 'neutral';
export type StatCardAccentColor = 'violet' | 'blue' | 'cyan' | 'green' | 'orange' | 'pink';

@Component({
  selector: 'ph-stat-card',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [ngClass]="cardClasses()">
      <div class="flex items-start justify-between">
        <div class="flex-1">
          <p class="text-sm font-medium text-slate-400 mb-1">{{ label() }}</p>
          <div class="flex items-baseline gap-2">
            <span class="text-3xl font-bold text-white">{{ value() }}</span>
            @if (suffix()) {
              <span class="text-lg text-slate-400">{{ suffix() }}</span>
            }
          </div>
          @if (trend() !== null && trendValue()) {
            <div class="flex items-center gap-1 mt-2">
              <span [ngClass]="trendClasses()">
                @if (trend() === 'up') {
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 17l5-5 5 5M7 7l5 5 5-5"/>
                  </svg>
                } @else if (trend() === 'down') {
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 7l-5 5-5-5M17 17l-5-5-5 5"/>
                  </svg>
                } @else {
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14"/>
                  </svg>
                }
                <span class="text-sm font-medium">{{ trendValue() }}</span>
              </span>
              @if (trendLabel()) {
                <span class="text-xs text-slate-500">{{ trendLabel() }}</span>
              }
            </div>
          }
        </div>
        @if (showIcon()) {
          <div [ngClass]="iconContainerClasses()">
            <ng-content select="[stat-icon]"></ng-content>
          </div>
        }
      </div>

      @if (showProgress()) {
        <div class="mt-4">
          <div class="flex justify-between text-xs text-slate-400 mb-1">
            <span>{{ progressLabel() }}</span>
            <span>{{ progressValue() }}%</span>
          </div>
          <div class="h-2 bg-slate-700/50 rounded-full overflow-hidden">
            <div
              class="h-full rounded-full transition-all duration-500"
              [style.width.%]="progressValue()"
              [ngClass]="progressBarClasses()"
            ></div>
          </div>
        </div>
      }

      @if (showFooter()) {
        <div class="mt-4 pt-4 border-t border-slate-700/50">
          <ng-content select="[stat-footer]"></ng-content>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }

    .ph-stat-card-base {
      background: linear-gradient(145deg, rgba(30, 41, 59, 0.5) 0%, rgba(15, 23, 42, 0.7) 100%);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(148, 163, 184, 0.08);
      position: relative;
      overflow: hidden;
      transition: all 0.3s ease;
    }

    .ph-stat-card-base:hover {
      border-color: rgba(148, 163, 184, 0.15);
      transform: translateY(-2px);
    }

    .variant-gradient {
      background: linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%);
    }

    .variant-outline {
      background: transparent;
      border: 2px solid rgba(148, 163, 184, 0.2);
    }

    .variant-outline:hover {
      border-color: rgba(59, 130, 246, 0.4);
    }
  `],
})
export class PhStatCardComponent {
  label = input.required<string>();
  value = input.required<string | number>();
  suffix = input<string>('');
  variant = input<StatCardVariant>('default');
  accentColor = input<StatCardAccentColor>('blue');
  trend = input<TrendDirection | null>(null);
  trendValue = input<string>('');
  trendLabel = input<string>('vs last period');
  showIcon = input(false);
  showProgress = input(false);
  progressValue = input(0);
  progressLabel = input('Progress');
  showFooter = input(false);

  private readonly accentColors: Record<StatCardAccentColor, { bg: string; text: string; gradient: string }> = {
    violet: { bg: 'bg-violet-500/20', text: 'text-violet-400', gradient: 'bg-gradient-to-r from-violet-500 to-violet-400' },
    blue: { bg: 'bg-blue-500/20', text: 'text-blue-400', gradient: 'bg-gradient-to-r from-blue-500 to-blue-400' },
    cyan: { bg: 'bg-cyan-500/20', text: 'text-cyan-400', gradient: 'bg-gradient-to-r from-cyan-500 to-cyan-400' },
    green: { bg: 'bg-green-500/20', text: 'text-green-400', gradient: 'bg-gradient-to-r from-green-500 to-green-400' },
    orange: { bg: 'bg-orange-500/20', text: 'text-orange-400', gradient: 'bg-gradient-to-r from-orange-500 to-orange-400' },
    pink: { bg: 'bg-pink-500/20', text: 'text-pink-400', gradient: 'bg-gradient-to-r from-pink-500 to-pink-400' },
  };

  cardClasses = computed(() => {
    const base = 'ph-stat-card-base p-6 rounded-2xl';
    const variants: Record<StatCardVariant, string> = {
      default: '',
      gradient: 'variant-gradient',
      outline: 'variant-outline',
    };
    return `${base} ${variants[this.variant()]}`;
  });

  trendClasses = computed(() => {
    const base = 'inline-flex items-center gap-0.5';
    const colors: Record<TrendDirection, string> = {
      up: 'text-green-400',
      down: 'text-red-400',
      neutral: 'text-slate-400',
    };
    return `${base} ${colors[this.trend() ?? 'neutral']}`;
  });

  iconContainerClasses = computed(() => {
    const accent = this.accentColors[this.accentColor()];
    return `w-12 h-12 rounded-xl ${accent.bg} flex items-center justify-center ${accent.text}`;
  });

  progressBarClasses = computed(() => {
    return this.accentColors[this.accentColor()].gradient;
  });
}
