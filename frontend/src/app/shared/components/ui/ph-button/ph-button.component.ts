import { ChangeDetectionStrategy, Component, input, output, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

type ButtonVariant = 'gradient' | 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

@Component({
  selector: 'ph-button',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      [type]="type()"
      [disabled]="disabled() || loading()"
      [ngClass]="buttonClasses()"
      (click)="clicked.emit($event)"
    >
      @if (loading()) {
        <svg class="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      }
      <ng-content></ng-content>
    </button>
  `,
  styles: [`
    .btn-gradient {
      background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 35%, #06b6d4 65%, #10b981 100%);
      background-size: 200% 200%;
      position: relative;
      overflow: hidden;
      transition: all 0.4s ease;
    }
    
    .btn-gradient::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
      transition: left 0.5s ease;
    }
    
    .btn-gradient:hover::before {
      left: 100%;
    }
    
    .btn-gradient:hover {
      background-position: 100% 50%;
      transform: translateY(-2px);
      box-shadow: 0 10px 40px -10px rgba(139, 92, 246, 0.5);
    }
    
    .btn-gradient:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: none;
    }
    
    .btn-gradient:disabled:hover::before {
      left: -100%;
    }
  `],
})
export class PhButtonComponent {
  // Signal inputs
  readonly variant = input<ButtonVariant>('gradient');
  readonly size = input<ButtonSize>('md');
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly fullWidth = input<boolean>(false);
  readonly iconOnly = input<boolean>(false);

  // Signal outputs
  readonly clicked = output<MouseEvent>();

  // Computed classes
  readonly buttonClasses = computed(() => {
    const base = 'inline-flex items-center justify-center font-semibold rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed';

    const variants: Record<ButtonVariant, string> = {
      gradient: 'btn-gradient text-white shadow-lg shadow-brand-violet/25',
      primary: 'bg-brand-blue hover:bg-blue-600 text-white focus:ring-blue-500',
      secondary: 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 focus:ring-slate-500',
      outline: 'border border-slate-600 hover:border-slate-500 hover:bg-slate-800/50 text-slate-300 hover:text-white focus:ring-slate-500',
      ghost: 'hover:bg-slate-800 text-slate-400 hover:text-white focus:ring-slate-500',
      danger: 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500',
    };

    const sizes: Record<ButtonSize, string> = {
      sm: this.iconOnly() ? 'p-2' : 'px-3 py-1.5 text-sm gap-1.5',
      md: this.iconOnly() ? 'p-2.5' : 'px-4 py-2.5 text-sm gap-2',
      lg: this.iconOnly() ? 'p-3' : 'px-6 py-3 text-base gap-2',
      xl: this.iconOnly() ? 'p-4' : 'px-8 py-4 text-lg gap-3',
    };

    const width = this.fullWidth() ? 'w-full' : '';

    return `${base} ${variants[this.variant()]} ${sizes[this.size()]} ${width}`;
  });
}
