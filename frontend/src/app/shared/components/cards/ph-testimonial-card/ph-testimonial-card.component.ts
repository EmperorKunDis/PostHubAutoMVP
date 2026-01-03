import { ChangeDetectionStrategy, Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export type TestimonialCardVariant = 'default' | 'featured' | 'compact' | 'quote';
export type TestimonialCardAccentColor = 'violet' | 'blue' | 'cyan' | 'green' | 'orange' | 'pink';

@Component({
  selector: 'ph-testimonial-card',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [ngClass]="cardClasses()">
      @if (variant() === 'quote') {
        <div class="mb-4">
          <svg [ngClass]="quoteIconClasses()" class="w-10 h-10" fill="currentColor" viewBox="0 0 24 24">
            <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z"/>
          </svg>
        </div>
      }

      <div class="mb-4">
        @if (rating()) {
          <div class="flex items-center gap-1 mb-3">
            @for (star of starsArray(); track $index) {
              <svg
                class="w-5 h-5"
                [class]="star <= rating() ? 'text-yellow-400' : 'text-slate-600'"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
              </svg>
            }
          </div>
        }

        <blockquote [ngClass]="quoteClasses()">
          "{{ quote() }}"
        </blockquote>
      </div>

      <div [ngClass]="authorContainerClasses()">
        @if (avatarUrl() || authorInitials()) {
          <div [ngClass]="avatarClasses()">
            @if (avatarUrl()) {
              <img [src]="avatarUrl()" [alt]="authorName()" class="w-full h-full object-cover"/>
            } @else {
              <span class="text-sm font-medium text-white">{{ authorInitials() }}</span>
            }
          </div>
        }
        <div>
          <p class="font-semibold text-white">{{ authorName() }}</p>
          @if (authorRole() || companyName()) {
            <p class="text-sm text-slate-400">
              @if (authorRole()) {
                <span>{{ authorRole() }}</span>
              }
              @if (authorRole() && companyName()) {
                <span> at </span>
              }
              @if (companyName()) {
                <span [ngClass]="companyNameClasses()">{{ companyName() }}</span>
              }
            </p>
          }
        </div>
        @if (companyLogo()) {
          <div class="ml-auto">
            <img [src]="companyLogo()" [alt]="companyName()" class="h-8 w-auto opacity-60"/>
          </div>
        }
      </div>

      @if (variant() === 'featured') {
        <div class="absolute -bottom-20 -right-20 w-40 h-40 rounded-full opacity-10" [ngClass]="glowClasses()"></div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }

    .ph-testimonial-card-base {
      background: linear-gradient(145deg, rgba(30, 41, 59, 0.5) 0%, rgba(15, 23, 42, 0.7) 100%);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(148, 163, 184, 0.08);
      position: relative;
      overflow: hidden;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .ph-testimonial-card-base:hover {
      border-color: rgba(148, 163, 184, 0.15);
      transform: translateY(-2px);
    }

    .variant-featured {
      border-color: rgba(59, 130, 246, 0.2);
    }

    .variant-featured:hover {
      border-color: rgba(59, 130, 246, 0.4);
      box-shadow: 0 20px 40px -15px rgba(59, 130, 246, 0.15);
    }

    .variant-quote {
      border-left: 3px solid;
      border-radius: 0 1rem 1rem 0;
    }
  `],
})
export class PhTestimonialCardComponent {
  quote = input.required<string>();
  authorName = input.required<string>();
  authorRole = input<string>('');
  companyName = input<string>('');
  companyLogo = input<string>('');
  avatarUrl = input<string>('');
  rating = input<number>(0);
  variant = input<TestimonialCardVariant>('default');
  accentColor = input<TestimonialCardAccentColor>('blue');

  private readonly accentColors: Record<TestimonialCardAccentColor, { bg: string; text: string; border: string }> = {
    violet: { bg: 'bg-violet-500', text: 'text-violet-400', border: 'border-violet-500' },
    blue: { bg: 'bg-blue-500', text: 'text-blue-400', border: 'border-blue-500' },
    cyan: { bg: 'bg-cyan-500', text: 'text-cyan-400', border: 'border-cyan-500' },
    green: { bg: 'bg-green-500', text: 'text-green-400', border: 'border-green-500' },
    orange: { bg: 'bg-orange-500', text: 'text-orange-400', border: 'border-orange-500' },
    pink: { bg: 'bg-pink-500', text: 'text-pink-400', border: 'border-pink-500' },
  };

  starsArray = computed(() => [1, 2, 3, 4, 5]);

  authorInitials = computed(() => {
    if (this.avatarUrl()) return '';
    const names = this.authorName().split(' ');
    if (names.length >= 2) {
      return `${names[0][0]}${names[1][0]}`.toUpperCase();
    }
    return names[0]?.substring(0, 2).toUpperCase() || '';
  });

  cardClasses = computed(() => {
    const base = 'ph-testimonial-card-base rounded-2xl';
    const paddings: Record<TestimonialCardVariant, string> = {
      default: 'p-6',
      featured: 'p-8',
      compact: 'p-4',
      quote: 'p-6',
    };
    const variants: Record<TestimonialCardVariant, string> = {
      default: '',
      featured: 'variant-featured',
      compact: '',
      quote: `variant-quote ${this.accentColors[this.accentColor()].border}`,
    };
    return `${base} ${paddings[this.variant()]} ${variants[this.variant()]}`;
  });

  quoteClasses = computed(() => {
    const sizes: Record<TestimonialCardVariant, string> = {
      default: 'text-base',
      featured: 'text-lg',
      compact: 'text-sm',
      quote: 'text-base italic',
    };
    return `text-slate-300 leading-relaxed ${sizes[this.variant()]}`;
  });

  quoteIconClasses = computed(() => {
    return this.accentColors[this.accentColor()].text + ' opacity-50';
  });

  authorContainerClasses = computed(() => {
    const base = 'flex items-center gap-3';
    const sizes: Record<TestimonialCardVariant, string> = {
      default: 'mt-4 pt-4 border-t border-slate-700/50',
      featured: 'mt-6 pt-6 border-t border-slate-700/50',
      compact: 'mt-3',
      quote: 'mt-4 pt-4 border-t border-slate-700/50',
    };
    return `${base} ${sizes[this.variant()]}`;
  });

  avatarClasses = computed(() => {
    const sizes: Record<TestimonialCardVariant, string> = {
      default: 'w-12 h-12',
      featured: 'w-14 h-14',
      compact: 'w-10 h-10',
      quote: 'w-12 h-12',
    };
    return `${sizes[this.variant()]} rounded-full overflow-hidden flex items-center justify-center bg-gradient-to-br from-slate-700 to-slate-800`;
  });

  companyNameClasses = computed(() => {
    return this.accentColors[this.accentColor()].text;
  });

  glowClasses = computed(() => {
    return this.accentColors[this.accentColor()].bg;
  });
}
