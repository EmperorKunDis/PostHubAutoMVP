import { ChangeDetectionStrategy, Component, input, forwardRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';

export type PhInputSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'ph-input',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => PhInputComponent),
      multi: true,
    },
  ],
  template: `
    <div class="space-y-1.5">
      @if (label()) {
        <label [for]="inputId" class="block text-sm font-medium text-slate-300">
          {{ label() }}
          @if (required()) {
            <span class="text-danger-400 ml-0.5">*</span>
          }
        </label>
      }
      <div class="relative">
        @if (iconLeft()) {
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span class="text-slate-500" [innerHTML]="iconLeft()"></span>
          </div>
        }
        <input
          [id]="inputId"
          [type]="type()"
          [placeholder]="placeholder()"
          [disabled]="isDisabled()"
          [required]="required()"
          [ngModel]="value()"
          (ngModelChange)="onValueChange($event)"
          (blur)="onTouched()"
          (focus)="focused.set(true)"
          (blur)="focused.set(false)"
          [class]="inputClasses"
        />
        @if (iconRight()) {
          <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <span class="text-slate-500" [innerHTML]="iconRight()"></span>
          </div>
        }
        @if (clearable() && value()) {
          <button
            type="button"
            class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300"
            (click)="clearValue()"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        }
      </div>
      @if (error()) {
        <p class="text-sm text-danger-400">{{ error() }}</p>
      } @else if (hint()) {
        <p class="text-sm text-slate-500">{{ hint() }}</p>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
    
    .ph-input {
      width: 100%;
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid rgba(71, 85, 105, 0.5);
      color: white;
      transition: all 0.2s ease;
    }

    .ph-input::placeholder {
      color: #64748b;
    }

    .ph-input:focus {
      outline: none;
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    .ph-input:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `],
})
export class PhInputComponent implements ControlValueAccessor {
  label = input<string>();
  type = input<'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search'>('text');
  placeholder = input('');
  size = input<PhInputSize>('md');
  required = input(false);
  error = input<string>();
  hint = input<string>();
  iconLeft = input<string>();
  iconRight = input<string>();
  clearable = input(false);

  value = signal('');
  isDisabled = signal(false);
  focused = signal(false);
  
  inputId = 'ph-input-' + Math.random().toString(36).slice(2, 9);

  private onChange: (value: string) => void = () => {};
  onTouched: () => void = () => {};

  get inputClasses(): string {
    const base = 'ph-input rounded-xl';
    const s = this.size();
    const hasError = !!this.error();
    const hasIconLeft = !!this.iconLeft();
    const hasIconRight = !!this.iconRight() || this.clearable();

    let sizeClass = '';
    switch (s) {
      case 'sm': sizeClass = 'px-3 py-2 text-sm'; break;
      case 'md': sizeClass = 'px-4 py-3 text-sm'; break;
      case 'lg': sizeClass = 'px-5 py-4 text-base'; break;
    }

    const errorClass = hasError ? 'border-danger-500 focus:border-danger-500' : '';
    const iconLeftClass = hasIconLeft ? 'pl-10' : '';
    const iconRightClass = hasIconRight ? 'pr-10' : '';

    return [base, sizeClass, errorClass, iconLeftClass, iconRightClass].filter(Boolean).join(' ');
  }

  writeValue(val: string): void {
    this.value.set(val ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled.set(isDisabled);
  }

  onValueChange(val: string): void {
    this.value.set(val);
    this.onChange(val);
  }

  clearValue(): void {
    this.value.set('');
    this.onChange('');
  }
}
