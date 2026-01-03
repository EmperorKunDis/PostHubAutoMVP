import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type PhLogoSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

@Component({
  selector: 'ph-logo',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="containerClasses">
      <span class="logo-text" [class]="textClasses">
        <span class="post">Post</span><span class="hub">Hub</span>
      </span>
    </div>
  `,
  styles: [`
    :host { display: inline-flex; }

    .logo-ring {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: #0f172a;
    }

    .logo-ring::before {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: inherit;
      padding: 2.5px;
      background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 35%, #06b6d4 65%, #10b981 100%);
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask-composite: exclude;
    }

    .logo-ring.glow::after {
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

    .logo-text {
      display: flex;
      align-items: center;
      font-family: 'Manrope', sans-serif;
      font-weight: 700;
      letter-spacing: -0.02em;
    }

    .logo-text .post {
      color: white;
    }

    .logo-text .hub {
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
      color: white;
      padding: 0.08em 0.35em;
      border-radius: 6px;
      margin-left: 0.12em;
    }

    .logo-xs { padding: 6px 10px; border-radius: 8px; }
    .logo-sm { padding: 10px 16px; border-radius: 10px; }
    .logo-md { padding: 14px 22px; border-radius: 12px; }
    .logo-lg { padding: 18px 28px; border-radius: 14px; }
    .logo-xl { padding: 24px 40px; border-radius: 20px; }

    .logo-xs::before { border-radius: 8px; padding: 2px; }
    .logo-sm::before { border-radius: 10px; padding: 2px; }
    .logo-md::before { border-radius: 12px; }
    .logo-lg::before { border-radius: 14px; }
    .logo-xl::before { border-radius: 20px; padding: 4px; }

    .text-xs { font-size: 0.875rem; }
    .text-sm { font-size: 1.125rem; }
    .text-md { font-size: 1.5rem; }
    .text-lg { font-size: 2rem; }
    .text-xl { font-size: 2.5rem; }
  `],
})
export class PhLogoComponent {
  size = input<PhLogoSize>('md');
  ring = input(true);
  glow = input(false);
  textOnly = input(false);

  get containerClasses(): string {
    const s = this.size();
    const hasGlow = this.glow();

    if (this.textOnly()) {
      return '';
    }

    const classes = ['logo-ring', 'logo-' + s];
    if (hasGlow) classes.push('glow');
    return classes.join(' ');
  }

  get textClasses(): string {
    const s = this.size();
    return 'text-' + s;
  }
}
