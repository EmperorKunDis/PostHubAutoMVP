
import { ChangeDetectionStrategy, Component, input, forwardRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';

export interface RadioOption {
    label: string;
    value: any;
    description?: string;
    disabled?: boolean;
}

@Component({
    selector: 'ph-radio-group',
    standalone: true,
    imports: [CommonModule, FormsModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PhRadioGroupComponent),
            multi: true,
        },
    ],
    template: `
    <div [class]="orientation() === 'horizontal' ? 'flex flex-row gap-6' : 'flex flex-col gap-4'" role="radiogroup">
      @if (label()) {
        <span class="text-sm font-medium text-slate-300 mb-2 block" role="presentation">{{ label() }}</span>
      }
      
      @for (option of options(); track option.value) {
        <div class="flex items-start gap-3">
          <div class="relative flex items-center mt-0.5">
            <input
              type="radio"
              [name]="name()"
              [id]="getId(option)"
              [value]="option.value"
              [disabled]="option.disabled || disabled()"
              [checked]="value() === option.value"
              (change)="onSelect(option.value)"
              (blur)="onTouched()"
              class="peer h-4 w-4 appearance-none rounded-full border border-slate-600 bg-slate-800 checked:border-brand-blue checked:border-4 focus:ring-2 focus:ring-brand-blue/20 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
            />
          </div>
          <label [for]="getId(option)" class="text-sm text-slate-300 cursor-pointer select-none" [class.opacity-50]="option.disabled || disabled()">
            {{ option.label }}
            @if (option.description) {
              <p class="text-xs text-slate-500 mt-0.5">{{ option.description }}</p>
            }
          </label>
        </div>
      }
    </div>
  `,
})
export class PhRadioGroupComponent implements ControlValueAccessor {
    options = input.required<RadioOption[]>();
    label = input<string>();
    name = input<string>('radio-group-' + Math.random().toString(36).slice(2, 9));
    orientation = input<'vertical' | 'horizontal'>('vertical');
    disabled = input(false);

    value = signal<any>(null);

    onChangeFn: (value: any) => void = () => { };
    onTouched: () => void = () => { };

    getId(option: RadioOption): string {
        return `${this.name()}-${option.value}`;
    }

    writeValue(val: any): void {
        this.value.set(val);
    }

    registerOnChange(fn: any): void {
        this.onChangeFn = fn;
    }

    registerOnTouched(fn: any): void {
        this.onTouched = fn;
    }

    onSelect(val: any): void {
        this.value.set(val);
        this.onChangeFn(val);
        this.onTouched();
    }
}
