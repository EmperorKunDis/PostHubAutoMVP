
import { ChangeDetectionStrategy, Component, input, output, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface PhTabItem {
    id: string;
    label: string;
    icon?: string;
    badge?: number | string;
    disabled?: boolean;
}

export type PhTabVariant = 'underline' | 'pills' | 'segmented';

@Component({
    selector: 'ph-tabs',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div [class]="containerClasses()">
      @for (tab of tabs(); track tab.id) {
        <button
          type="button"
          (click)="onSelect(tab)"
          [disabled]="tab.disabled"
          [class]="getTabClasses(tab)"
        >
          @if (tab.icon) {
            <span [innerHTML]="tab.icon" class="w-4 h-4 mr-2"></span>
          }
          <span>{{ tab.label }}</span>
          
          @if (tab.badge) {
            <span [class]="getBadgeClasses(tab)">
              {{ tab.badge }}
            </span>
          }

          @if (variant() === 'underline' && activeTab() === tab.id) {
            <span class="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-blue shadow-[0_-2px_10px_rgba(59,130,246,0.5)]"></span>
          }
        </button>
      }
    </div>
  `,
})
export class PhTabsComponent {
    tabs = input.required<PhTabItem[]>();
    activeTab = input.required<string>();
    variant = input<PhTabVariant>('underline');
    fullWidth = input(false);

    tabChange = output<PhTabItem>();

    containerClasses = computed(() => {
        const v = this.variant();
        const base = 'flex overflow-x-auto no-scrollbar';

        if (v === 'segmented') {
            return `${base} bg-slate-900/50 p-1 rounded-xl border border-slate-700/50`;
        }

        if (v === 'pills') {
            return `${base} gap-2`;
        }

        return `${base} gap-6 border-b border-slate-700/50`;
    });

    getTabClasses(tab: PhTabItem): string {
        const isActive = this.activeTab() === tab.id;
        const v = this.variant();
        const fw = this.fullWidth() ? 'flex-1 justify-center' : '';
        const base = 'group relative flex items-center whitespace-nowrap px-4 py-2.5 text-sm font-medium transition-all focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed';

        if (v === 'segmented') {
            const active = 'bg-slate-700 text-white shadow-sm rounded-lg';
            const inactive = 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 rounded-lg';
            return `${base} ${fw} ${isActive ? active : inactive}`;
        }

        if (v === 'pills') {
            const active = 'bg-brand-blue text-white shadow-lg shadow-brand-blue/20 rounded-full';
            const inactive = 'text-slate-400 hover:text-white hover:bg-slate-800 rounded-full border border-transparent hover:border-slate-700';
            return `${base} ${fw} ${isActive ? active : inactive}`;
        }

        // Underline
        const active = 'text-brand-blue';
        const inactive = 'text-slate-400 hover:text-slate-200 hover:border-slate-300';
        return `${base} ${fw} ${isActive ? active : inactive}`;
    }

    getBadgeClasses(tab: PhTabItem): string {
        const isActive = this.activeTab() === tab.id;
        const base = 'ml-2 py-0.5 px-2 rounded-full text-[10px] font-bold';

        if (isActive) {
            return `${base} bg-white/20 text-white`;
        }
        return `${base} bg-slate-800 text-slate-400 group-hover:bg-slate-700 group-hover:text-slate-300`;
    }

    onSelect(tab: PhTabItem): void {
        if (!tab.disabled) {
            this.tabChange.emit(tab);
        }
    }
}
