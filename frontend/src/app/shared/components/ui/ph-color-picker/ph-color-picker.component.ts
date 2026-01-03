
import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';

let colorPickerIdCounter = 0;

@Component({
    selector: 'ph-color-picker',
    standalone: true,
    imports: [CommonModule, FormsModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: PhColorPickerComponent,
            multi: true
        }
    ],
    template: `
    <div class="w-full">
      @if (label()) {
        <label [attr.for]="inputId" class="block text-sm font-medium text-slate-300 mb-1.5">{{ label() }}</label>
      }
      
      <div class="flex items-center gap-3">
        <!-- Color Preview & Click Trigger -->
        <div class="relative">
          <input
            type="color"
            [id]="inputId"
            [disabled]="disabled()"
            [value]="value()"
            (input)="onInput($event)"
            (blur)="onTouched()"
            class="absolute inset-0 opacity-0 w-10 h-10 cursor-pointer disabled:cursor-not-allowed z-10"
          />
          <div 
            class="w-10 h-10 rounded-lg border border-slate-600 shadow-sm"
            [style.background-color]="value()"
          ></div>
        </div>
        
        <!-- Hex Input -->
        <div class="flex-1 relative">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-mono">#</span>
            <input
              type="text"
              class="w-full bg-slate-800/50 border border-slate-700 rounded-lg py-2 pl-7 pr-3 text-sm text-white focus:ring-2 focus:ring-brand-blue/50 focus:border-brand-blue/50 transition-all font-mono uppercase"
              [value]="value().replace('#', '')"
              (input)="onHexInput($event)"
              maxlength="6"
              [disabled]="disabled()"
            />
        </div>
      </div>
    </div>
  `,
})
export class PhColorPickerComponent implements ControlValueAccessor {
    label = input<string>();
    disabled = input(false);

    inputId = `ph-color-picker-${++colorPickerIdCounter}`;
    value = signal('#3b82f6'); // Default blue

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

    onHexInput(event: Event) {
        const val = (event.target as HTMLInputElement).value;
        // Basic validation logic
        if (/^[0-9A-Fa-f]{0,6}$/.test(val)) {
            if (val.length === 6) {
                this.value.set('#' + val);
                this.onChangeFn('#' + val);
            } else if (val.length === 3) {
                // support 3 char expansion? maybe later.
            }
        }
    }
}
