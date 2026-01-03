import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type GradientTextVariant = 'brand' | 'violet-blue' | 'blue-cyan' | 'cyan-green' | 'sunset' | 'custom';
export type GradientTextSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl';
export type GradientTextWeight = 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold';
export type GradientTextElement = 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

@Component({
  selector: 'ph-gradient-text',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (as()) {
      @case ('h1') {
        <h1 [ngClass]="textClasses" [style]="customGradientStyle">
          <ng-container *ngTemplateOutlet="content"></ng-container>
        </h1>
      }
      @case ('h2') {
        <h2 [ngClass]="textClasses" [style]="customGradientStyle">
          <ng-container *ngTemplateOutlet="content"></ng-container>
        </h2>
      }
      @case ('h3') {
        <h3 [ngClass]="textClasses" [style]="customGradientStyle">
          <ng-container *ngTemplateOutlet="content"></ng-container>
        </h3>
      }
      @case ('h4') {
        <h4 [ngClass]="textClasses" [style]="customGradientStyle">
          <ng-container *ngTemplateOutlet="content"></ng-container>
        </h4>
      }
      @case ('h5') {
        <h5 [ngClass]="textClasses" [style]="customGradientStyle">
          <ng-container *ngTemplateOutlet="content"></ng-container>
        </h5>
      }
      @case ('h6') {
        <h6 [ngClass]="textClasses" [style]="customGradientStyle">
          <ng-container *ngTemplateOutlet="content"></ng-container>
        </h6>
      }
      @case ('p') {
        <p [ngClass]="textClasses" [style]="customGradientStyle">
          <ng-container *ngTemplateOutlet="content"></ng-container>
        </p>
      }
      @default {
        <span [ngClass]="textClasses" [style]="customGradientStyle">
          <ng-container *ngTemplateOutlet="content"></ng-container>
        </span>
      }
    }

    <ng-template #content>
      @if (text()) {
        {{ text() }}
      } @else {
        <ng-content></ng-content>
      }
    </ng-template>
  `,
  styles: [`
    :host {
      display: inline;
    }

    .gradient-brand {
      background-image: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 35%, #06b6d4 65%, #10b981 100%);
    }

    .gradient-violet-blue {
      background-image: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%);
    }

    .gradient-blue-cyan {
      background-image: linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%);
    }

    .gradient-cyan-green {
      background-image: linear-gradient(135deg, #06b6d4 0%, #10b981 100%);
    }

    .gradient-sunset {
      background-image: linear-gradient(135deg, #f97316 0%, #ec4899 50%, #8b5cf6 100%);
    }

    .animated-gradient {
      background-size: 200% auto;
      animation: gradientShift 8s ease infinite;
    }

    @keyframes gradientShift {
      0%, 100% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
    }
  `]
})
export class PhGradientTextComponent {
  // Inputs
  text = input<string>('');
  variant = input<GradientTextVariant>('brand');
  size = input<GradientTextSize>('md');
  weight = input<GradientTextWeight>('bold');
  as = input<GradientTextElement>('span');
  animated = input<boolean>(false);
  customGradient = input<string>('');

  get textClasses(): string {
    const base = 'bg-clip-text text-transparent';

    const gradients: Record<GradientTextVariant, string> = {
      brand: 'gradient-brand',
      'violet-blue': 'gradient-violet-blue',
      'blue-cyan': 'gradient-blue-cyan',
      'cyan-green': 'gradient-cyan-green',
      sunset: 'gradient-sunset',
      custom: ''
    };

    const sizes: Record<GradientTextSize, string> = {
      xs: 'text-xs',
      sm: 'text-sm',
      md: 'text-base',
      lg: 'text-lg',
      xl: 'text-xl',
      '2xl': 'text-2xl',
      '3xl': 'text-3xl',
      '4xl': 'text-4xl',
      '5xl': 'text-5xl'
    };

    const weights: Record<GradientTextWeight, string> = {
      normal: 'font-normal',
      medium: 'font-medium',
      semibold: 'font-semibold',
      bold: 'font-bold',
      extrabold: 'font-extrabold'
    };

    const animation = this.animated() ? 'animated-gradient' : '';

    return `${base} ${gradients[this.variant()]} ${sizes[this.size()]} ${weights[this.weight()]} ${animation}`;
  }

  get customGradientStyle(): string {
    if (this.variant() === 'custom' && this.customGradient()) {
      return `background-image: ${this.customGradient()}`;
    }
    return '';
  }
}
