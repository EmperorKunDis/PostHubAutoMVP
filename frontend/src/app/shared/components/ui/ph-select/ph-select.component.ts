
import { ChangeDetectionStrategy, Component, input, forwardRef, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

let selectIdCounter = 0;

export interface SelectOption {
    label: string;
    value: any;
    icon?: string;
    description?: string;
}

@Component({
    selector: 'ph-select',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PhSelectComponent),
            multi: true,
        },
    ],
    template: `
    <div class="relative" (clickOutside)="isOpen.set(false)">
      @if (label()) {
        <label [attr.for]="buttonId" class="block text-sm font-medium text-slate-300 mb-1.5">
          {{ label() }}
          @if (required()) { <span class="text-red-400">*</span> }
        </label>
      }

      <!-- Trigger Button -->
      <button
        type="button"
        [id]="buttonId"
        [disabled]="disabled()"
        (click)="toggleOpen()"
        class="relative w-full cursor-default rounded-xl bg-slate-800/60 py-3 pl-4 pr-10 text-left text-white ring-1 ring-inset ring-slate-600/50 focus:outline-none focus:ring-2 focus:ring-brand-blue/50 sm:text-sm sm:leading-6 transition-all shadow-sm hover:ring-slate-500/50"
        [class.opacity-50]="disabled()"
        [class.cursor-not-allowed]="disabled()"
      >
        <span class="flex items-center gap-2 truncate">
          @if (selectedOption()?.icon) {
            <span [innerHTML]="selectedOption()?.icon" class="w-4 h-4 text-slate-400"></span>
          }
          <span [class.text-slate-400]="!selectedOption()">{{ selectedOption()?.label || placeholder() }}</span>
        </span>
        <span class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
          <svg class="h-5 w-5 text-slate-500 transition-transform duration-200" [class.rotate-180]="isOpen()" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fill-rule="evenodd" d="M10 3a1 1 0 01.707.293l3 3a1 1 0 01-1.414 1.414L10 5.414 7.707 7.707a1 1 0 01-1.414-1.414l3-3A1 1 0 0110 3zm-3.707 9.293a1 1 0 011.414 0L10 14.586l2.293-2.293a1 1 0 011.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clip-rule="evenodd" />
          </svg>
        </span>
      </button>

      <!-- Dropdown Menu -->
      @if (isOpen()) {
        <div class="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-xl bg-slate-800 py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm border border-slate-700 backdrop-blur-xl">
          @if (searchable()) {
            <div class="sticky top-0 z-10 bg-slate-800 p-2 border-b border-slate-700">
              <input
                type="text"
                [placeholder]="searchPlaceholder()"
                class="w-full bg-slate-900/50 rounded-lg border-0 py-1.5 px-3 text-white ring-1 ring-inset ring-slate-700 placeholder:text-slate-500 focus:ring-2 focus:ring-brand-blue sm:text-sm sm:leading-6"
                (input)="search($event)"
                (click)="$event.stopPropagation()"
              />
            </div>
          }

          @for (option of filteredOptions(); track option.value) {
            <div
              role="option"
              tabindex="0"
              [attr.aria-selected]="isSelected(option)"
              (click)="select(option)"
              (keydown.enter)="select(option)"
              (keydown.space)="select(option)"
              class="relative cursor-pointer select-none py-2.5 pl-3 pr-9 text-slate-200 hover:bg-brand-blue/10 hover:text-white transition-colors"
              [class.bg-brand-blue-500_10]="isSelected(option)"
              [class.text-brand-blue-400]="isSelected(option)"
            >
              <div class="flex items-center gap-2">
                @if (option.icon) {
                  <span [innerHTML]="option.icon" class="w-4 h-4 text-slate-500"></span>
                }
                <div class="flex flex-col">
                  <span class="block truncate font-medium">{{ option.label }}</span>
                  @if (option.description) {
                    <span class="block truncate text-xs text-slate-500">{{ option.description }}</span>
                  }
                </div>
              </div>

              @if (isSelected(option)) {
                <span class="absolute inset-y-0 right-0 flex items-center pr-4 text-brand-blue-400">
                  <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fill-rule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clip-rule="evenodd" />
                  </svg>
                </span>
              }
            </div>
          }

          @if (filteredOptions().length === 0) {
            <div class="py-3 px-3 text-center text-sm text-slate-500">
              No options found
            </div>
          }
        </div>
      }
      
      @if (error()) {
        <p class="mt-1 text-sm text-red-400">{{ error() }}</p>
      } @else if (hint()) {
        <p class="mt-1 text-sm text-slate-500">{{ hint() }}</p>
      }
    </div>
  `,
})
export class PhSelectComponent implements ControlValueAccessor {
    options = input.required<SelectOption[]>();
    label = input<string>();
    placeholder = input('Select an option');
    searchPlaceholder = input('Search...');
    required = input(false);
    disabled = input(false);
    searchable = input(false);
    error = input<string>();
    hint = input<string>();

    buttonId = `ph-select-${++selectIdCounter}`;
    value = signal<any>(null);
    isOpen = signal(false);
    filterText = signal('');

    // Computed
    selectedOption = computed(() => this.options().find(o => o.value === this.value()));
    filteredOptions = computed(() => {
        const text = this.filterText().toLowerCase();
        if (!text) return this.options();
        return this.options().filter(o =>
            o.label.toLowerCase().includes(text) ||
            o.description?.toLowerCase().includes(text)
        );
    });

    onChangeFn: (value: any) => void = () => { };
    onTouched: () => void = () => { };

    writeValue(val: any): void {
        this.value.set(val);
    }

    registerOnChange(fn: any): void {
        this.onChangeFn = fn;
    }

    registerOnTouched(fn: any): void {
        this.onTouched = fn;
    }

    toggleOpen(): void {
        if (this.disabled()) return;
        this.isOpen.update(v => !v);
        if (!this.isOpen()) {
            this.onTouched();
        } else {
            // Focus search input if searchable?
            this.filterText.set('');
        }
    }

    select(option: SelectOption): void {
        this.value.set(option.value);
        this.onChangeFn(option.value);
        this.isOpen.set(false);
        this.onTouched();
    }

    search(event: Event): void {
        const input = event.target as HTMLInputElement;
        this.filterText.set(input.value);
    }

    isSelected(option: SelectOption): boolean {
        return this.value() === option.value;
    }
}
