import { ChangeDetectionStrategy, Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

type IconBoxSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
type IconBoxColor = 'violet' | 'blue' | 'cyan' | 'green' | 'amber' | 'red' | 'slate';
type IconBoxVariant = 'soft' | 'solid' | 'gradient' | 'outline';

@Component({
  selector: 'ph-icon-box',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [ngClass]="boxClasses()">
      <ng-content></ng-content>
    </div>
  `,
  styles: [`
    .icon-gradient-violet { background: linear-gradient(135deg, #8b5cf6, #7c3aed); }
    .icon-gradient-blue { background: linear-gradient(135deg, #3b82f6, #2563eb); }
    .icon-gradient-cyan { background: linear-gradient(135deg, #06b6d4, #0891b2); }
    .icon-gradient-green { background: linear-gradient(135deg, #10b981, #059669); }
    .icon-gradient-amber { background: linear-gradient(135deg, #f59e0b, #d97706); }
    .icon-gradient-red { background: linear-gradient(135deg, #ef4444, #dc2626); }
    .icon-gradient-brand { background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 50%, #06b6d4 100%); }
  `],
})
export class PhIconBoxComponent {
  // Signal inputs
  readonly size = input<IconBoxSize>('md');
  readonly color = input<IconBoxColor>('blue');
  readonly variant = input<IconBoxVariant>('soft');
  readonly rounded = input<'md' | 'lg' | 'xl' | '2xl' | 'full'>('xl');

  private readonly sizeMap: Record<IconBoxSize, string> = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
    '2xl': 'w-20 h-20',
  };

  private readonly colorMap: Record<IconBoxColor, Record<IconBoxVariant, string>> = {
    violet: {
      soft: 'bg-violet-500/20 text-violet-400',
      solid: 'bg-violet-500 text-white',
      gradient: 'icon-gradient-violet text-white',
      outline: 'border-2 border-violet-500/50 text-violet-400',
    },
    blue: {
      soft: 'bg-blue-500/20 text-blue-400',
      solid: 'bg-blue-500 text-white',
      gradient: 'icon-gradient-blue text-white',
      outline: 'border-2 border-blue-500/50 text-blue-400',
    },
    cyan: {
      soft: 'bg-cyan-500/20 text-cyan-400',
      solid: 'bg-cyan-500 text-white',
      gradient: 'icon-gradient-cyan text-white',
      outline: 'border-2 border-cyan-500/50 text-cyan-400',
    },
    green: {
      soft: 'bg-emerald-500/20 text-emerald-400',
      solid: 'bg-emerald-500 text-white',
      gradient: 'icon-gradient-green text-white',
      outline: 'border-2 border-emerald-500/50 text-emerald-400',
    },
    amber: {
      soft: 'bg-amber-500/20 text-amber-400',
      solid: 'bg-amber-500 text-white',
      gradient: 'icon-gradient-amber text-white',
      outline: 'border-2 border-amber-500/50 text-amber-400',
    },
    red: {
      soft: 'bg-red-500/20 text-red-400',
      solid: 'bg-red-500 text-white',
      gradient: 'icon-gradient-red text-white',
      outline: 'border-2 border-red-500/50 text-red-400',
    },
    slate: {
      soft: 'bg-slate-700/50 text-slate-400',
      solid: 'bg-slate-600 text-white',
      gradient: 'bg-gradient-to-br from-slate-600 to-slate-700 text-white',
      outline: 'border-2 border-slate-600/50 text-slate-400',
    },
  };

  // Computed classes
  readonly boxClasses = computed(() => {
    const size = this.sizeMap[this.size()];
    const color = this.colorMap[this.color()][this.variant()];
    const rounded = `rounded-${this.rounded()}`;
    return `${size} ${color} ${rounded} flex items-center justify-center flex-shrink-0 transition-all`;
  });
}
