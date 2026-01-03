import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ListHeaderSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'ph-list-header',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [ngClass]="containerClasses">
      <!-- Left Side -->
      <div class="flex items-center gap-3 min-w-0">
        <!-- Icon -->
        @if (icon()) {
          <div [ngClass]="iconContainerClasses">
            <span>{{ icon() }}</span>
          </div>
        }

        <!-- Title & Count -->
        <div class="flex items-center gap-2 min-w-0">
          <h3 [ngClass]="titleClasses">{{ title() }}</h3>
          @if (count() !== null && count() !== undefined) {
            <span [ngClass]="countClasses">{{ count() }}</span>
          }
        </div>

        <!-- Custom left content -->
        <ng-content select="[left]"></ng-content>
      </div>

      <!-- Center: Search / Filters -->
      @if (showSearch()) {
        <div [ngClass]="searchContainerClasses">
          <div class="relative">
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              [placeholder]="searchPlaceholder()"
              [value]="searchValue()"
              [ngClass]="searchInputClasses"
              (input)="onSearchInput($event)"
              (keyup.enter)="searchSubmit.emit(searchValue())"
            />
            @if (searchValue()) {
              <button
                type="button"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
                (click)="clearSearch()"
              >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            }
          </div>
        </div>
      }

      <!-- Custom center content -->
      <ng-content select="[center]"></ng-content>

      <!-- Right Side: Actions -->
      <div class="flex items-center gap-2 flex-shrink-0">
        <!-- View Toggle -->
        @if (showViewToggle()) {
          <div class="flex items-center border border-slate-700 rounded-lg overflow-hidden">
            <button
              type="button"
              [ngClass]="getViewButtonClasses('grid')"
              (click)="viewChange.emit('grid')"
              title="Grid view"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
            <button
              type="button"
              [ngClass]="getViewButtonClasses('list')"
              (click)="viewChange.emit('list')"
              title="List view"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        }

        <!-- Sort Dropdown Trigger -->
        @if (showSort()) {
          <button
            type="button"
            [ngClass]="sortButtonClasses"
            (click)="sortClick.emit()"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
            </svg>
            @if (sortLabel()) {
              <span class="ml-1.5">{{ sortLabel() }}</span>
            }
          </button>
        }

        <!-- Filter Button -->
        @if (showFilter()) {
          <button
            type="button"
            [ngClass]="filterButtonClasses"
            (click)="filterClick.emit()"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            @if (filterCount() > 0) {
              <span [ngClass]="filterCountClasses">{{ filterCount() }}</span>
            }
          </button>
        }

        <!-- Primary Action -->
        @if (actionLabel()) {
          <button
            type="button"
            [ngClass]="actionButtonClasses"
            (click)="actionClick.emit()"
          >
            @if (actionIcon()) {
              <span class="mr-1.5">{{ actionIcon() }}</span>
            } @else {
              <svg class="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            }
            {{ actionLabel() }}
          </button>
        }

        <!-- Custom actions -->
        <ng-content select="[actions]"></ng-content>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class PhListHeaderComponent {
  // Inputs
  title = input.required<string>();
  icon = input<string>('');
  count = input<number | null>(null);
  size = input<ListHeaderSize>('md');

  // Search
  showSearch = input<boolean>(false);
  searchPlaceholder = input<string>('Search...');
  searchValue = input<string>('');

  // View Toggle
  showViewToggle = input<boolean>(false);
  currentView = input<'grid' | 'list'>('grid');

  // Sort
  showSort = input<boolean>(false);
  sortLabel = input<string>('');

  // Filter
  showFilter = input<boolean>(false);
  filterCount = input<number>(0);

  // Action
  actionLabel = input<string>('');
  actionIcon = input<string>('');

  // Outputs
  searchChange = output<string>();
  searchSubmit = output<string>();
  viewChange = output<'grid' | 'list'>();
  sortClick = output<void>();
  filterClick = output<void>();
  actionClick = output<void>();

  get containerClasses(): string {
    const sizes: Record<ListHeaderSize, string> = {
      sm: 'py-2',
      md: 'py-3',
      lg: 'py-4'
    };

    return `flex flex-wrap items-center justify-between gap-4 ${sizes[this.size()]}`;
  }

  get iconContainerClasses(): string {
    const sizes: Record<ListHeaderSize, string> = {
      sm: 'w-7 h-7 text-sm',
      md: 'w-8 h-8 text-base',
      lg: 'w-10 h-10 text-lg'
    };

    return `flex items-center justify-center rounded-lg bg-slate-800/50 border border-slate-700/50 ${sizes[this.size()]}`;
  }

  get titleClasses(): string {
    const sizes: Record<ListHeaderSize, string> = {
      sm: 'text-sm',
      md: 'text-base',
      lg: 'text-lg'
    };

    return `font-semibold text-slate-100 truncate ${sizes[this.size()]}`;
  }

  get countClasses(): string {
    const sizes: Record<ListHeaderSize, string> = {
      sm: 'text-xs px-1.5 py-0.5',
      md: 'text-xs px-2 py-0.5',
      lg: 'text-sm px-2.5 py-1'
    };

    return `rounded-full bg-slate-700/50 text-slate-400 font-medium ${sizes[this.size()]}`;
  }

  get searchContainerClasses(): string {
    const sizes: Record<ListHeaderSize, string> = {
      sm: 'w-48',
      md: 'w-64',
      lg: 'w-80'
    };

    return `flex-1 max-w-xs lg:max-w-sm ${sizes[this.size()]}`;
  }

  get searchInputClasses(): string {
    const sizes: Record<ListHeaderSize, string> = {
      sm: 'pl-9 pr-9 py-1.5 text-xs',
      md: 'pl-10 pr-10 py-2 text-sm',
      lg: 'pl-10 pr-10 py-2.5 text-sm'
    };

    return `w-full bg-slate-800/50 border border-slate-700/50 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 transition-colors ${sizes[this.size()]}`;
  }

  getViewButtonClasses(view: 'grid' | 'list'): string {
    const base = 'p-2 transition-colors';
    const active = this.currentView() === view
      ? 'bg-slate-700 text-slate-100'
      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800';

    return `${base} ${active}`;
  }

  get sortButtonClasses(): string {
    const sizes: Record<ListHeaderSize, string> = {
      sm: 'px-2 py-1.5 text-xs',
      md: 'px-3 py-2 text-sm',
      lg: 'px-3 py-2.5 text-sm'
    };

    return `inline-flex items-center rounded-lg border border-slate-700 text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors ${sizes[this.size()]}`;
  }

  get filterButtonClasses(): string {
    const sizes: Record<ListHeaderSize, string> = {
      sm: 'p-1.5',
      md: 'p-2',
      lg: 'p-2.5'
    };

    const hasFilters = this.filterCount() > 0
      ? 'border-primary-500/50 text-primary-400'
      : 'border-slate-700 text-slate-400 hover:text-slate-200';

    return `inline-flex items-center gap-1 rounded-lg border hover:bg-slate-800 transition-colors ${sizes[this.size()]} ${hasFilters}`;
  }

  get filterCountClasses(): string {
    return 'inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-primary-500 text-white text-[10px] font-bold';
  }

  get actionButtonClasses(): string {
    const sizes: Record<ListHeaderSize, string> = {
      sm: 'px-3 py-1.5 text-xs',
      md: 'px-4 py-2 text-sm',
      lg: 'px-4 py-2.5 text-sm'
    };

    return `inline-flex items-center font-medium rounded-lg bg-primary-600 hover:bg-primary-700 text-white transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-slate-900 ${sizes[this.size()]}`;
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchChange.emit(value);
  }

  clearSearch(): void {
    this.searchChange.emit('');
  }
}
