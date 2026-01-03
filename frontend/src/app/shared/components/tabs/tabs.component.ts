import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';

export interface TabItem {
  id: string;
  label: string;
  icon?: string;
  badge?: number;
  disabled?: boolean;
}

export type TabVariant = 'underline' | 'pills' | 'buttons';

@Component({
  selector: 'app-tabs',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [ngClass]="containerClasses()">
      @for (tab of tabs(); track tab.id) {
        <button
          type="button"
          (click)="selectTab(tab)"
          [disabled]="tab.disabled"
          [ngClass]="getTabClasses(tab)"
        >
          @if (tab.icon) {
            <span [innerHTML]="tab.icon" class="w-4 h-4"></span>
          }
          <span>{{ tab.label }}</span>
          @if (tab.badge !== undefined && tab.badge > 0) {
            <span [ngClass]="getBadgeClasses(tab)">
              {{ tab.badge > 99 ? '99+' : tab.badge }}
            </span>
          }
        </button>
      }

      @if (variant() === 'underline') {
        <div
          class="absolute bottom-0 h-0.5 bg-blue-500 transition-all duration-300"
          [style.left.px]="indicatorLeft()"
          [style.width.px]="indicatorWidth()"
        ></div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }

    .tabs-underline {
      @apply relative flex gap-1 border-b border-slate-700/50;
    }

    .tabs-pills {
      @apply flex gap-1 p-1 bg-slate-800/50 rounded-xl;
    }

    .tabs-buttons {
      @apply flex gap-2;
    }

    /* Underline variant */
    .tab-underline {
      @apply relative px-4 py-3 text-sm font-medium transition-colors;
    }

    .tab-underline-default {
      @apply text-slate-400 hover:text-white;
    }

    .tab-underline-active {
      @apply text-white;
    }

    /* Pills variant */
    .tab-pills {
      @apply px-4 py-2 text-sm font-medium rounded-lg transition-all;
    }

    .tab-pills-default {
      @apply text-slate-400 hover:text-white hover:bg-slate-700/50;
    }

    .tab-pills-active {
      @apply text-white bg-slate-700;
    }

    /* Buttons variant */
    .tab-buttons {
      @apply px-4 py-2 text-sm font-medium rounded-lg border transition-all;
    }

    .tab-buttons-default {
      @apply text-slate-400 border-slate-700/50 hover:text-white hover:border-slate-600 hover:bg-slate-800/30;
    }

    .tab-buttons-active {
      @apply text-white border-blue-500 bg-blue-500/10;
    }

    .tab-disabled {
      @apply opacity-50 cursor-not-allowed pointer-events-none;
    }
  `],
})
export class TabsComponent {
  // Signal inputs
  tabs = input<TabItem[]>([]);
  activeTab = input<string>('');
  variant = input<TabVariant>('underline');
  fullWidth = input<boolean>(false);

  // Signal outputs
  tabChange = output<TabItem>();

  // Local state
  indicatorLeft = signal<number>(0);
  indicatorWidth = signal<number>(0);
  selectedTab = signal<string>('');

  // Computed classes
  containerClasses = computed(() => {
    const base = `tabs-${this.variant()}`;
    const width = this.fullWidth() ? 'w-full' : 'inline-flex';
    return `${base} ${width}`;
  });

  getTabClasses(tab: TabItem): string {
    const variantValue = this.variant();
    const base = `tab-${variantValue} flex items-center gap-2`;
    const currentActive = this.selectedTab() || this.activeTab();
    const isActive = tab.id === currentActive;
    const state = isActive
      ? `tab-${variantValue}-active`
      : `tab-${variantValue}-default`;
    const disabled = tab.disabled ? 'tab-disabled' : '';
    const width = this.fullWidth() ? 'flex-1 justify-center' : '';

    return `${base} ${state} ${disabled} ${width}`;
  }

  getBadgeClasses(tab: TabItem): string {
    const currentActive = this.selectedTab() || this.activeTab();
    const isActive = tab.id === currentActive;
    const base = 'ml-1.5 px-1.5 py-0.5 text-[10px] font-bold rounded-full';
    const colors = isActive
      ? 'bg-blue-500 text-white'
      : 'bg-slate-700 text-slate-300';
    return `${base} ${colors}`;
  }

  selectTab(tab: TabItem): void {
    if (tab.disabled) return;
    this.selectedTab.set(tab.id);
    this.tabChange.emit(tab);
  }
}
