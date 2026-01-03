import { ChangeDetectionStrategy, Component, input, signal, computed, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  FormsModule,
} from '@angular/forms';

export type InputType = 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search';

@Component({
  selector: 'app-input',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true,
    },
  ],
  template: `
    <div class="space-y-1">
      @if (label()) {
        <label [for]="inputId" class="block text-secondary-400 text-sm">
          {{ label() }}
          @if (required()) {
            <span class="text-danger-400">*</span>
          }
        </label>
      }
      <div class="relative">
        @if (icon()) {
          <div
            class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"
          >
            <span class="text-secondary-500" [innerHTML]="icon()"></span>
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
          [ngClass]="inputClasses()"
        />
      </div>
      @if (error()) {
        <p class="text-danger-400 text-sm">{{ error() }}</p>
      }
      @if (hint() && !error()) {
        <p class="text-secondary-500 text-sm">{{ hint() }}</p>
      }
    </div>
  `,
})
export class InputComponent implements ControlValueAccessor {
  // Signal inputs
  label = input<string>('');
  type = input<InputType>('text');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  error = input<string>('');
  hint = input<string>('');
  icon = input<string>('');

  // Local state
  value = signal<string>('');
  isDisabled = signal<boolean>(false);
  inputId = `input-${Math.random().toString(36).slice(2, 9)}`;

  onChange: (value: string) => void = () => {};
  onTouched: () => void = () => {};

  // Computed classes
  inputClasses = computed(() => {
    const base =
      'input-base w-full px-4 py-3 bg-secondary-800 border rounded-lg text-white placeholder-secondary-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors';
    const hasIcon = this.icon() ? 'pl-10' : '';
    const borderColor = this.error()
      ? 'border-danger-500'
      : 'border-secondary-700';
    const disabledState = this.isDisabled() ? 'opacity-50 cursor-not-allowed' : '';

    return `${base} ${hasIcon} ${borderColor} ${disabledState}`;
  });

  writeValue(value: string): void {
    this.value.set(value ?? '');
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

  onValueChange(value: string): void {
    this.value.set(value);
    this.onChange(value);
  }
}
