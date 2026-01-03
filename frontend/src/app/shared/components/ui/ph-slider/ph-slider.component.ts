
import { ChangeDetectionStrategy, Component, input, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';

let sliderIdCounter = 0;

@Component({
    selector: 'ph-slider',
    standalone: true,
    imports: [CommonModule, FormsModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: PhSliderComponent,
            multi: true
        }
    ],
    template: `
    <div class="w-full select-none touch-none">
      @if (label()) {
        <div class="flex justify-between mb-2">
          <label [attr.for]="inputId" class="text-sm font-medium text-slate-300">{{ label() }}</label>
          <span class="text-sm font-medium text-brand-blue">{{ value() }}{{ unit() }}</span>
        </div>
      }
      
      <div class="relative flex items-center h-6 group">
        <!-- Track Background -->
        <div class="absolute w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
           <!-- Active Fill -->
           <div class="h-full bg-brand-blue" [style.width.%]="percentage()"></div>
        </div>
        
        <!-- Native Range Input (Opacity 0 but clickable for accessibility/interaction) -->
        <input
          type="range"
          [id]="inputId"
          [min]="min()"
          [max]="max()"
          [step]="step()"
          [disabled]="disabled()"
          [value]="value()"
          (input)="onInput($event)"
          (blur)="onTouched()"
          class="absolute w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-20"
        />

        <!-- Custom Thumb Handle (Visual Only) -->
        <div
            class="absolute h-4 w-4 bg-white border-2 border-brand-blue rounded-full shadow-lg pointer-events-none z-10 transition-transform duration-75 ease-out group-hover:scale-110"
            [style.left.%]="percentage()"
            [style.transform]="'translateX(-50%)'"
        ></div>
      </div>
      
      <div class="flex justify-between mt-1">
        <span class="text-xs text-slate-500">{{ min() }}{{ unit() }}</span>
        <span class="text-xs text-slate-500">{{ max() }}{{ unit() }}</span>
      </div>
    </div>
  `
})
export class PhSliderComponent implements ControlValueAccessor {
    label = input<string>();
    min = input(0);
    max = input(100);
    step = input(1);
    unit = input('');
    disabled = input(false);

    inputId = `ph-slider-${++sliderIdCounter}`;
    value = signal(0);
    percentage = computed(() => {
        const val = this.value();
        const min = this.min();
        const max = this.max();
        if (max === min) return 0;
        return Math.min(100, Math.max(0, ((val - min) / (max - min)) * 100));
    });

    onChangeFn: (val: number) => void = () => { };
    onTouched: () => void = () => { };

    writeValue(val: number): void {
        if (val !== null && val !== undefined) {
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
        // handled via input signal binding if parent uses [disabled]
    }

    onInput(event: Event) {
        const val = Number((event.target as HTMLInputElement).value);
        this.value.set(val);
        this.onChangeFn(val);
    }
}
