
import { ChangeDetectionStrategy, Component, input, forwardRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
    selector: 'ph-toggle',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PhToggleComponent),
            multi: true,
        },
    ],
    template: `
    <div class="flex items-start gap-3">
      <button
        type="button"
        role="switch"
        [attr.aria-checked]="checked()"
        [id]="inputId"
        [disabled]="disabled()"
        (click)="toggle()"
        class="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-blue/20 ring-offset-2 ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed"
        [class.bg-brand-blue]="checked()"
        [class.bg-slate-700]="!checked()"
      >
        <span class="sr-only">Use setting</span>
        <span
          class="pointer-events-none relative inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
          [class.translate-x-5]="checked()"
          [class.translate-x-0]="!checked()"
        >
          <span
            class="absolute inset-0 flex h-full w-full items-center justify-center transition-opacity"
            [class.opacity-0]="checked()"
            [class.opacity-100]="!checked()"
            aria-hidden="true"
          >
            <svg class="h-3 w-3 text-slate-400" fill="none" viewBox="0 0 12 12">
              <path d="M4 8l2-2m0 0l2-2M6 6L4 4m2 2l2 2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
          <span
            class="absolute inset-0 flex h-full w-full items-center justify-center transition-opacity"
            [class.opacity-100]="checked()"
            [class.opacity-0]="!checked()"
            aria-hidden="true"
          >
            <svg class="h-3 w-3 text-brand-blue" fill="currentColor" viewBox="0 0 12 12">
              <path d="M3.707 5.293a1 1 0 00-1.414 1.414l1.414-1.414zM5 8l-.707.707a1 1 0 001.414 0L5 8zm4.707-3.293a1 1 0 00-1.414-1.414l1.414 1.414zm-7.414 2l2 2 1.414-1.414-2-2-1.414 1.414zm3.414 2l4-4-1.414-1.414-4 4 1.414 1.414z" />
            </svg>
          </span>
        </span>
      </button>

      @if (label()) {
        <label [for]="inputId" class="cursor-pointer select-none">
          <span class="block text-sm font-medium text-slate-200">{{ label() }}</span>
          @if (description()) {
            <span class="block text-xs text-slate-500 mt-0.5">{{ description() }}</span>
          }
        </label>
      }
    </div>
  `,
})
export class PhToggleComponent implements ControlValueAccessor {
    label = input<string>();
    description = input<string>();
    disabled = input(false);

    checked = signal(false);
    inputId = 'ph-toggle-' + Math.random().toString(36).slice(2, 9);

    onChangeFn: (value: boolean) => void = () => { };
    onTouched: () => void = () => { };

    writeValue(value: boolean): void {
        this.checked.set(!!value);
    }

    registerOnChange(fn: any): void {
        this.onChangeFn = fn;
    }

    registerOnTouched(fn: any): void {
        this.onTouched = fn;
    }

    toggle(): void {
        if (this.disabled()) return;
        const newValue = !this.checked();
        this.checked.set(newValue);
        this.onChangeFn(newValue);
        this.onTouched();
    }
}
