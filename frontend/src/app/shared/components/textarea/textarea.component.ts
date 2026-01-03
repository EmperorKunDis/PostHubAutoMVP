import { ChangeDetectionStrategy, Component, input, signal, computed, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  FormsModule,
} from '@angular/forms';

@Component({
  selector: 'app-textarea',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TextareaComponent),
      multi: true,
    },
  ],
  template: `
    <div class="space-y-1">
      @if (label()) {
        <label [for]="textareaId" class="block text-slate-400 text-sm font-medium">
          {{ label() }}
          @if (required()) {
            <span class="text-red-400">*</span>
          }
        </label>
      }

      <div class="relative">
        <textarea
          [id]="textareaId"
          [placeholder]="placeholder()"
          [disabled]="isDisabled()"
          [required]="required()"
          [rows]="rows()"
          [maxLength]="maxLength() || null"
          [ngModel]="value()"
          (ngModelChange)="onValueChange($event)"
          (blur)="onTouched()"
          [ngClass]="textareaClasses()"
        ></textarea>

        @if (maxLength() && showCount()) {
          <div class="absolute bottom-2 right-3 text-xs text-slate-500">
            {{ value().length || 0 }}/{{ maxLength() }}
          </div>
        }
      </div>

      @if (error()) {
        <p class="text-red-400 text-sm flex items-center gap-1">
          <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
          </svg>
          {{ error() }}
        </p>
      }

      @if (hint() && !error()) {
        <p class="text-slate-500 text-sm">{{ hint() }}</p>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }

    textarea {
      resize: vertical;
      min-height: 80px;
    }
  `],
})
export class TextareaComponent implements ControlValueAccessor {
  // Signal inputs
  label = input<string>('');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  error = input<string>('');
  hint = input<string>('');
  rows = input<number>(4);
  maxLength = input<number | null>(null);
  showCount = input<boolean>(true);

  // Local state
  value = signal<string>('');
  isDisabled = signal<boolean>(false);
  textareaId = `textarea-${Math.random().toString(36).slice(2, 9)}`;

  onChange: (value: string) => void = () => {};
  onTouched: () => void = () => {};

  // Computed classes
  textareaClasses = computed(() => {
    const base =
      'w-full px-4 py-3 bg-slate-900/60 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200';
    const borderColor = this.error()
      ? 'border-red-500/50'
      : 'border-slate-700/50';
    const disabledState = this.isDisabled() ? 'opacity-50 cursor-not-allowed' : '';
    const paddingBottom = this.maxLength() && this.showCount() ? 'pb-8' : '';

    return `${base} ${borderColor} ${disabledState} ${paddingBottom}`;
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
