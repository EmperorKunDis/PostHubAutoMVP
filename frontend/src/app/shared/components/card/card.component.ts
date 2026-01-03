import { ChangeDetectionStrategy, Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [ngClass]="[cardClasses(), clickable() ? 'cursor-pointer hover:border-primary-500/50' : '']"
    >
      @if (title() || headerContent()) {
        <div class="flex items-center justify-between mb-4" [ngClass]="headerClass()">
          <div>
            @if (title()) {
              <h3 class="text-lg font-semibold text-white">{{ title() }}</h3>
            }
            @if (subtitle()) {
              <p class="text-secondary-400 text-sm mt-0.5">{{ subtitle() }}</p>
            }
          </div>
          <ng-content select="[card-header-action]"></ng-content>
        </div>
      }
      <ng-content></ng-content>
      @if (footerContent()) {
        <div class="mt-4 pt-4 border-t border-secondary-700">
          <ng-content select="[card-footer]"></ng-content>
        </div>
      }
    </div>
  `,
})
export class CardComponent {
  // Signal inputs
  title = input<string>('');
  subtitle = input<string>('');
  padding = input<CardPadding>('md');
  clickable = input<boolean>(false);
  noBorder = input<boolean>(false);
  headerContent = input<boolean>(false);
  footerContent = input<boolean>(false);

  // Computed classes
  cardClasses = computed(() => {
    const base = 'card-base bg-secondary-800 rounded-xl transition-colors';
    const border = this.noBorder() ? '' : 'border border-secondary-700';
    const paddingMap: Record<CardPadding, string> = {
      none: '',
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8',
    };

    return `${base} ${border} ${paddingMap[this.padding()]}`;
  });

  headerClass = computed(() => {
    return this.title() || this.subtitle() ? '' : 'hidden';
  });
}
