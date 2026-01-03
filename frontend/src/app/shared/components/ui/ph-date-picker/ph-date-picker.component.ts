
import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';

let datePickerIdCounter = 0;

@Component({
    selector: 'ph-date-picker',
    standalone: true,
    imports: [CommonModule, FormsModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: PhDatePickerComponent,
            multi: true
        }
    ],
    template: `
    <div class="w-full">
      @if (label()) {
        <label [attr.for]="inputId" class="block text-sm font-medium text-slate-300 mb-1.5">{{ label() }}</label>
      }
      
      <div class="relative">
        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg class="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        
        <!-- Native Date Picker styled to look custom -->
        <input
          type="date"
          [id]="inputId"
          class="block w-full pl-10 pr-3 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-blue/50 focus:border-brand-blue/50 transition-all sm:text-sm [color-scheme:dark]"
          [disabled]="disabled()"
          [value]="value()"
          (input)="onInput($event)"
          (blur)="onTouched()"
        />
      </div>
      
      @if (description()) {
        <p class="mt-1.5 text-xs text-slate-500">{{ description() }}</p>
      }
    </div>
  `,
})
export class PhDatePickerComponent implements ControlValueAccessor {
    label = input<string>();
    description = input<string>();
    disabled = input(false);

    inputId = `ph-date-picker-${++datePickerIdCounter}`;
    value = signal('');

    onChangeFn: (val: string) => void = () => { };
    onTouched: () => void = () => { };

    writeValue(val: string): void {
        if (val) {
            this.value.set(val);
        }
    }

    registerOnChange(fn: any): void {
        this.onChangeFn = fn;
    }

    registerOnTouched(fn: any): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        // handled via input signal binding
    }

    onInput(event: Event) {
        const val = (event.target as HTMLInputElement).value;
        this.value.set(val);
        this.onChangeFn(val);
    }
}
