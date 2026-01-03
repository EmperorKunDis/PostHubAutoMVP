import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type PhBadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'violet' | 'cyan';
export type PhBadgeSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'ph-badge',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span [class]="badgeClasses">
      @if (dot()) {
        <span class="w-1.5 h-1.5 rounded-full mr-1.5" [class]="dotClasses"></span>
      }
      @if (icon()) {
        <span class="mr-1" [innerHTML]="icon()"></span>
      }
      <ng-content></ng-content>
    </span>
  `,
  styles: [`
    :host { display: inline-flex; }
    
    .ph-badge {
      display: inline-flex;
      align-items: center;
      font-weight: 500;
      white-space: nowrap;
    }

    .ph-badge-pill { border-radius: 9999px; }
    .ph-badge-rounded { border-radius: 0.375rem; }
  `],
})
export class PhBadgeComponent {
  variant = input<PhBadgeVariant>('default');
  size = input<PhBadgeSize>('md');
  dot = input(false);
  icon = input<string>();
  pill = input(true);
  outline = input(false);

  get badgeClasses(): string {
    const base = 'ph-badge';
    const v = this.variant();
    const s = this.size();
    const isOutline = this.outline();

    let variantClass = '';
    if (isOutline) {
      switch (v) {
        case 'default': variantClass = 'border border-slate-600 text-slate-300'; break;
        case 'primary': variantClass = 'border border-primary-500 text-primary-400'; break;
        case 'success': variantClass = 'border border-success-500 text-success-400'; break;
        case 'warning': variantClass = 'border border-warning-500 text-warning-400'; break;
        case 'danger': variantClass = 'border border-danger-500 text-danger-400'; break;
        case 'info': variantClass = 'border border-info-500 text-info-400'; break;
        case 'violet': variantClass = 'border border-violet-500 text-violet-400'; break;
        case 'cyan': variantClass = 'border border-cyan-500 text-cyan-400'; break;
      }
    } else {
      switch (v) {
        case 'default': variantClass = 'bg-slate-700 text-slate-300'; break;
        case 'primary': variantClass = 'bg-primary-500/20 text-primary-400'; break;
        case 'success': variantClass = 'bg-success-500/20 text-success-400'; break;
        case 'warning': variantClass = 'bg-warning-500/20 text-warning-400'; break;
        case 'danger': variantClass = 'bg-danger-500/20 text-danger-400'; break;
        case 'info': variantClass = 'bg-info-500/20 text-info-400'; break;
        case 'violet': variantClass = 'bg-violet-500/20 text-violet-400'; break;
        case 'cyan': variantClass = 'bg-cyan-500/20 text-cyan-400'; break;
      }
    }

    let sizeClass = '';
    switch (s) {
      case 'sm': sizeClass = 'px-2 py-0.5 text-xs'; break;
      case 'md': sizeClass = 'px-2.5 py-0.5 text-xs'; break;
      case 'lg': sizeClass = 'px-3 py-1 text-sm'; break;
    }

    const shapeClass = this.pill() ? 'ph-badge-pill' : 'ph-badge-rounded';

    return [base, variantClass, sizeClass, shapeClass].filter(Boolean).join(' ');
  }

  get dotClasses(): string {
    const v = this.variant();
    switch (v) {
      case 'default': return 'bg-slate-400';
      case 'primary': return 'bg-primary-400';
      case 'success': return 'bg-success-400';
      case 'warning': return 'bg-warning-400';
      case 'danger': return 'bg-danger-400';
      case 'info': return 'bg-info-400';
      case 'violet': return 'bg-violet-400';
      case 'cyan': return 'bg-cyan-400';
      default: return 'bg-slate-400';
    }
  }
}
