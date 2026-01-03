import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
  computed,
  forwardRef,
  ElementRef,
  HostListener,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  FormsModule,
} from '@angular/forms';

export interface SelectOption {
  value: string | number;
  label: string;
  icon?: string;
  disabled?: boolean;
}

@Component({
  selector: 'app-select',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectComponent),
      multi: true,
    },
  ],
  template: `
    <div class="relative w-full">
      @if (label()) {
        <label [for]="elementId()" class="block text-slate-400 text-sm font-medium mb-1">
          {{ label() }}
          @if (required()) {
            <span class="text-red-400">*</span>
          }
        </label>
      }

      <!-- Trigger -->
      <button
        type="button"
        [id]="elementId()"
        [disabled]="isDisabled()"
        (click)="toggleDropdown()"
        [ngClass]="triggerClasses()"
      >
        <span [class.text-slate-500]="!selectedOption()">
          {{ selectedOption()?.label || placeholder() }}
        </span>
        <svg
          class="w-4 h-4 text-slate-400 transition-transform"
          [class.rotate-180]="isOpen()"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <!-- Dropdown -->
      @if (isOpen()) {
        <div class="absolute z-50 w-full mt-1 py-1 glass-dropdown rounded-xl shadow-xl border border-slate-700/50 max-h-60 overflow-auto">
          @if (searchable()) {
            <div class="px-3 py-2 border-b border-slate-700/50">
              <input
                type="text"
                [placeholder]="searchPlaceholder()"
                [ngModel]="searchQuery()"
                (ngModelChange)="searchQuery.set($event)"
                class="w-full px-3 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          }

          @for (option of filteredOptions(); track option.value) {
            <button
              type="button"
              [disabled]="option.disabled"
              (click)="selectOption(option)"
              [ngClass]="getOptionClasses(option)"
            >
              @if (option.icon) {
                <span [innerHTML]="option.icon" class="w-4 h-4"></span>
              }
              <span>{{ option.label }}</span>
              @if (isSelected(option)) {
                <svg class="w-4 h-4 text-blue-400 ml-auto" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                </svg>
              }
            </button>
          } @empty {
            <div class="px-4 py-3 text-slate-500 text-sm text-center">
              No results found
            </div>
          }
        </div>
      }

      @if (error()) {
        <p class="mt-1 text-red-400 text-sm">{{ error() }}</p>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }

    .glass-dropdown {
      background: linear-gradient(145deg, rgba(30, 41, 59, 0.95) 0%, rgba(15, 23, 42, 0.98) 100%);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
    }
  `],
})
export class SelectComponent implements ControlValueAccessor {
  private elementRef = inject(ElementRef);

  // Signal inputs
  label = input<string>('');
  placeholder = input<string>('Select...');
  options = input<SelectOption[]>([]);
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  error = input<string>('');
  searchable = input<boolean>(false);
  searchPlaceholder = input<string>('Search...');
  id = input<string>('');

  // Signal outputs
  selectionChange = output<SelectOption>();

  // Local state
  isOpen = signal<boolean>(false);
  searchQuery = signal<string>('');
  value = signal<string | number | null>(null);
  isDisabled = signal<boolean>(false);

  private uniqueId = `select-${Math.random().toString(36).substr(2, 9)}`;

  onChange: (value: string | number | null) => void = () => {};
  onTouched: () => void = () => {};

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen.set(false);
    }
  }

  // Computed values
  elementId = computed(() => this.id() || this.uniqueId);

  selectedOption = computed(() => {
    const currentValue = this.value();
    return this.options().find((opt) => opt.value === currentValue);
  });

  filteredOptions = computed(() => {
    const query = this.searchQuery().toLowerCase();
    if (!query) return this.options();
    return this.options().filter((opt) =>
      opt.label.toLowerCase().includes(query)
    );
  });

  triggerClasses = computed(() => {
    const base =
      'w-full flex items-center justify-between px-4 py-3 bg-slate-900/60 border rounded-xl text-white transition-all duration-200';
    const borderColor = this.error()
      ? 'border-red-500/50'
      : this.isOpen()
        ? 'border-blue-500 ring-2 ring-blue-500/20'
        : 'border-slate-700/50 hover:border-slate-600';
    const disabledState = this.isDisabled() ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer';

    return `${base} ${borderColor} ${disabledState}`;
  });

  getOptionClasses(option: SelectOption): string {
    const base = 'w-full flex items-center gap-2 px-4 py-2.5 text-sm text-left transition-colors';
    const selected = this.isSelected(option)
      ? 'bg-blue-500/10 text-blue-400'
      : 'text-slate-300 hover:bg-slate-800/50 hover:text-white';
    const disabled = option.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer';

    return `${base} ${selected} ${disabled}`;
  }

  toggleDropdown(): void {
    if (!this.isDisabled()) {
      this.isOpen.update(open => !open);
      if (!this.isOpen()) {
        this.searchQuery.set('');
      }
    }
  }

  selectOption(option: SelectOption): void {
    if (option.disabled) return;

    this.value.set(option.value);
    this.onChange(option.value);
    this.selectionChange.emit(option);
    this.isOpen.set(false);
    this.searchQuery.set('');
  }

  isSelected(option: SelectOption): boolean {
    return option.value === this.value();
  }

  writeValue(value: string | number | null): void {
    this.value.set(value);
  }

  registerOnChange(fn: (value: string | number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled.set(isDisabled);
  }
}
