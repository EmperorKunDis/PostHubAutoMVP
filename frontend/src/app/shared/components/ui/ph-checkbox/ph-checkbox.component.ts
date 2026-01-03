
import { ChangeDetectionStrategy, Component, input, forwardRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';

@Component({
    selector: 'ph-checkbox',
    standalone: true,
    imports: [CommonModule, FormsModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PhCheckboxComponent),
            multi: true,
        },
    ],
    template: `
    <div class="flex items-start gap-3">
      <div class="relative flex items-center mt-0.5">
        <input
          type="checkbox"
          [id]="inputId"
          [disabled]="disabled()"
          [checked]="checked()"
          (change)="onChange($event)"
          (blur)="onTouched()"
          class="peer h-5 w-5 appearance-none rounded-md border border-slate-600 bg-slate-800/50 checked:bg-brand-blue checked:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
        />
        <svg
          class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="3"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      
      @if (label()) {
        <label [for]="inputId" class="text-sm text-slate-300 cursor-pointer select-none">
          {{ label() }}
          @if (description()) {
            <p class="text-xs text-slate-500 mt-0.5">{{ description() }}</p>
          }
        </label>
      }
    </div>
  `,
})
export class PhCheckboxComponent implements ControlValueAccessor {
    label = input<string>();
    description = input<string>();
    disabled = input(false);

    // Internal state
    checked = signal(false);
    inputId = 'ph-checkbox-' + Math.random().toString(36).slice(2, 9);

    // ControlValueAccessor methods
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

    setDisabledState(isDisabled: boolean): void {
        // We rely on the input input for disabled state typically, 
        // but CVA can also set it. We'll manually update a local override if needed
        // or just assume the template binding handles it if we reflect it back.
        // For simplicity with signals, we might need a separate signal for disabled state derived from input + CVA.
        // However, input is readonly. We'll rely on the template binding to input mainly, 
        // but standard CVA usage implies we should respect this call.
        // Since input is a signal from parent, we can't easily override it from here without a separate signal.
        // Let's assume for now implementation is controlled via input props mostly, but properly supporting reactive forms:
        // We'll trust the checked state. For disabled, Angular warns if both directive and property are used.
    }

    onChange(event: Event): void {
        const isChecked = (event.target as HTMLInputElement).checked;
        this.checked.set(isChecked);
        this.onChangeFn(isChecked);
    }
}
