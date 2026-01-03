import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface StatItem {
  label: string;
  value: string | number;
  icon?: string;
  trend?: number;
  trendLabel?: string;
  suffix?: string;
  prefix?: string;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
}

export type StatsRowLayout = 'row' | 'grid';
export type StatsRowSize = 'sm' | 'md' | 'lg';
export type StatsRowVariant = 'default' | 'cards' | 'minimal';

@Component({
  selector: 'ph-stats-row',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [ngClass]="containerClasses">
      @for (stat of stats(); track stat.label; let i = $index; let last = $last) {
        <div [ngClass]="getStatClasses(stat)">
          <!-- Icon -->
          @if (stat.icon) {
            <div [ngClass]="iconContainerClasses">
              <span [ngClass]="iconClasses">{{ stat.icon }}</span>
            </div>
          }

          <!-- Content -->
          <div [ngClass]="contentClasses">
            <!-- Label -->
            <span [ngClass]="labelClasses">{{ stat.label }}</span>

            <!-- Value Row -->
            <div class="flex items-baseline gap-2">
              <!-- Value -->
              <span [ngClass]="getValueClasses(stat)">
                @if (stat.prefix) {
                  <span class="text-slate-400 font-normal">{{ stat.prefix }}</span>
                }
                {{ formatValue(stat.value) }}
                @if (stat.suffix) {
                  <span class="text-slate-400 text-[0.65em] font-normal ml-0.5">{{ stat.suffix }}</span>
                }
              </span>

              <!-- Trend -->
              @if (stat.trend !== undefined && stat.trend !== null) {
                <span [ngClass]="getTrendClasses(stat.trend)">
                  @if (stat.trend > 0) {
                    <svg class="w-3 h-3 mr-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M5 15l7-7 7 7" />
                    </svg>
                  } @else if (stat.trend < 0) {
                    <svg class="w-3 h-3 mr-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  }
                  {{ formatTrend(stat.trend) }}
                </span>
              }
            </div>

            <!-- Trend Label -->
            @if (stat.trendLabel) {
              <span [ngClass]="trendLabelClasses">{{ stat.trendLabel }}</span>
            }
          </div>
        </div>

        <!-- Divider (for row layout) -->
        @if (variant() === 'default' && layout() === 'row' && !last && showDividers()) {
          <div class="w-px h-12 bg-slate-700/50 self-center"></div>
        }
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class PhStatsRowComponent {
  // Inputs
  stats = input.required<StatItem[]>();
  layout = input<StatsRowLayout>('row');
  size = input<StatsRowSize>('md');
  variant = input<StatsRowVariant>('default');
  showDividers = input<boolean>(true);
  columns = input<number>(4);

  get containerClasses(): string {
    if (this.layout() === 'grid') {
      const cols: Record<number, string> = {
        2: 'grid-cols-2',
        3: 'grid-cols-3',
        4: 'grid-cols-2 lg:grid-cols-4',
        5: 'grid-cols-2 lg:grid-cols-5',
        6: 'grid-cols-2 lg:grid-cols-3 xl:grid-cols-6'
      };
      return `grid ${cols[this.columns()] || 'grid-cols-4'} gap-4`;
    }

    return 'flex flex-wrap items-center justify-between gap-4';
  }

  getStatClasses(_stat: StatItem): string {
    const variants: Record<StatsRowVariant, string> = {
      default: 'flex items-center gap-3',
      cards: 'flex items-center gap-3 p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 backdrop-blur-sm',
      minimal: 'flex flex-col'
    };

    return variants[this.variant()];
  }

  get iconContainerClasses(): string {
    const sizes: Record<StatsRowSize, string> = {
      sm: 'w-8 h-8',
      md: 'w-10 h-10',
      lg: 'w-12 h-12'
    };

    return `flex items-center justify-center rounded-lg bg-slate-800/80 border border-slate-700/50 ${sizes[this.size()]}`;
  }

  get iconClasses(): string {
    const sizes: Record<StatsRowSize, string> = {
      sm: 'text-base',
      md: 'text-lg',
      lg: 'text-xl'
    };

    return sizes[this.size()];
  }

  get contentClasses(): string {
    return 'flex flex-col';
  }

  get labelClasses(): string {
    const sizes: Record<StatsRowSize, string> = {
      sm: 'text-[10px]',
      md: 'text-xs',
      lg: 'text-sm'
    };

    return `text-slate-400 font-medium ${sizes[this.size()]}`;
  }

  getValueClasses(stat: StatItem): string {
    const sizes: Record<StatsRowSize, string> = {
      sm: 'text-lg',
      md: 'text-xl',
      lg: 'text-2xl'
    };

    const variants: Record<string, string> = {
      default: 'text-slate-100',
      primary: 'text-primary-400',
      success: 'text-success-400',
      warning: 'text-warning-400',
      danger: 'text-danger-400'
    };

    const variant = stat.variant || 'default';

    return `font-bold tabular-nums ${sizes[this.size()]} ${variants[variant]}`;
  }

  getTrendClasses(trend: number): string {
    const sizes: Record<StatsRowSize, string> = {
      sm: 'text-[10px]',
      md: 'text-xs',
      lg: 'text-sm'
    };

    let colorClass = 'text-slate-400';
    if (trend > 0) {
      colorClass = 'text-success-400';
    } else if (trend < 0) {
      colorClass = 'text-danger-400';
    }

    return `inline-flex items-center font-medium ${sizes[this.size()]} ${colorClass}`;
  }

  get trendLabelClasses(): string {
    const sizes: Record<StatsRowSize, string> = {
      sm: 'text-[9px]',
      md: 'text-[10px]',
      lg: 'text-xs'
    };

    return `text-slate-500 ${sizes[this.size()]}`;
  }

  formatValue(value: string | number): string {
    if (typeof value === 'number') {
      if (value >= 1000000) {
        return (value / 1000000).toFixed(1) + 'M';
      }
      if (value >= 1000) {
        return (value / 1000).toFixed(1) + 'K';
      }
      return value.toLocaleString();
    }
    return value;
  }

  formatTrend(trend: number): string {
    const prefix = trend > 0 ? '+' : '';
    return `${prefix}${trend.toFixed(1)}%`;
  }
}
