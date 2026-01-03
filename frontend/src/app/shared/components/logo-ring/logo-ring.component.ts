import { ChangeDetectionStrategy, Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export type LogoSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

@Component({
  selector: 'app-logo-ring',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [ngClass]="containerClasses()">
      <div [ngClass]="textClasses()">
        <span class="post">Post</span>
        <span class="hub">Hub</span>
      </div>
    </div>
  `,
  styles: [`
    .logo-ring-container {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: #0f172a;
    }

    .logo-ring-container::before {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 35%, #06b6d4 65%, #10b981 100%);
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask-composite: exclude;
    }

    .logo-ring-container.animated::before {
      background-size: 200% 200%;
      animation: gradientShift 4s ease infinite;
    }

    .logo-ring-container.glow::after {
      content: '';
      position: absolute;
      inset: -8px;
      border-radius: 20px;
      background: linear-gradient(
        135deg,
        rgba(139, 92, 246, 0.25) 0%,
        rgba(59, 130, 246, 0.15) 35%,
        rgba(6, 182, 212, 0.15) 65%,
        rgba(16, 185, 129, 0.25) 100%
      );
      filter: blur(12px);
      z-index: -1;
    }

    /* Size variants */
    .size-xs { padding: 6px 10px; border-radius: 8px; }
    .size-xs::before { border-radius: 8px; padding: 1.5px; }
    .size-sm { padding: 10px 16px; border-radius: 10px; }
    .size-sm::before { border-radius: 10px; padding: 2px; }
    .size-md { padding: 14px 22px; border-radius: 12px; }
    .size-md::before { border-radius: 12px; padding: 2.5px; }
    .size-lg { padding: 18px 28px; border-radius: 14px; }
    .size-lg::before { border-radius: 14px; padding: 3px; }
    .size-xl { padding: 24px 40px; border-radius: 20px; }
    .size-xl::before { border-radius: 20px; padding: 4px; }

    /* Text styles */
    .logo-text {
      display: flex;
      align-items: center;
      font-family: 'Manrope', sans-serif;
      font-weight: 700;
      letter-spacing: -0.02em;
    }

    .logo-text .post { color: white; }

    .logo-text .hub {
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
      color: white;
      padding: 0.08em 0.35em;
      border-radius: 6px;
      margin-left: 0.12em;
    }

    /* Text size variants */
    .text-xs { font-size: 0.875rem; }
    .text-xs .hub { border-radius: 4px; }
    .text-sm { font-size: 1rem; }
    .text-sm .hub { border-radius: 4px; }
    .text-md { font-size: 1.5rem; }
    .text-md .hub { border-radius: 6px; }
    .text-lg { font-size: 2rem; }
    .text-lg .hub { border-radius: 8px; }
    .text-xl { font-size: 3rem; }
    .text-xl .hub { border-radius: 10px; }

    @keyframes gradientShift {
      0%, 100% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
    }
  `],
})
export class LogoRingComponent {
  // Signal inputs
  size = input<LogoSize>('md');
  glow = input<boolean>(false);
  animated = input<boolean>(true);

  // Computed classes
  containerClasses = computed(() => {
    const classes = ['logo-ring-container', `size-${this.size()}`];
    if (this.glow()) classes.push('glow');
    if (this.animated()) classes.push('animated');
    return classes.join(' ');
  });

  textClasses = computed(() => {
    return `logo-text text-${this.size()}`;
  });
}
