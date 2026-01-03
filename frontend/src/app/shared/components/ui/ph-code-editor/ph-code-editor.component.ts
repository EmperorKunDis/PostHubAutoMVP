
import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';

@Component({
    selector: 'ph-code-editor',
    standalone: true,
    imports: [CommonModule, FormsModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: PhCodeEditorComponent,
            multi: true
        }
    ],
    template: `
    <div class="w-full rounded-xl border border-slate-700 bg-[#1e1e1e] overflow-hidden flex flex-col font-mono text-sm">
      @if (label()) {
        <div class="flex items-center justify-between px-4 py-2 border-b border-slate-700 bg-slate-800">
          <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider">{{ label() }}</span>
          <span class="text-xs text-slate-500">{{ language() }}</span>
        </div>
      }
      
      <div class="relative flex-1 min-h-[200px] flex">
        <!-- Line Numbers (Simple visual mock) -->
        <div class="w-10 bg-[#1e1e1e] border-r border-slate-700/50 text-slate-600 text-right pr-2 py-3 select-none leading-6">
           @for (line of lineNumbers(); track line) {
             <div>{{ line }}</div>
           }
        </div>
        
        <!-- Editor Area -->
        <textarea
          class="flex-1 bg-transparent border-none text-slate-300 p-3 focus:ring-0 leading-6 resize-none outline-none font-mono whitespace-pre"
          [value]="value()"
          (input)="onInput($event)"
          (blur)="onTouched()"
          [disabled]="disabled()"
          spellcheck="false"
        ></textarea>
      </div>
    </div>
  `,
})
export class PhCodeEditorComponent implements ControlValueAccessor {
    label = input<string>();
    language = input('typescript');
    disabled = input(false);

    value = signal('');

    // Simple line counting for visual effect
    lineNumbers = signal<number[]>([1]);

    onChangeFn: (val: string) => void = () => { };
    onTouched: () => void = () => { };

    writeValue(val: string): void {
        if (val !== null && val !== undefined) {
            this.value.set(val);
            this.updateLineNumbers(val);
        }
    }

    registerOnChange(fn: any): void {
        this.onChangeFn = fn;
    }

    registerOnTouched(fn: any): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        // handled via binding
    }

    onInput(event: Event) {
        const val = (event.target as HTMLTextAreaElement).value;
        this.value.set(val);
        this.updateLineNumbers(val);
        this.onChangeFn(val);
    }

    updateLineNumbers(val: string) {
        const lines = val.split('\n').length;
        this.lineNumbers.set(Array.from({ length: Math.max(1, lines) }, (_, i) => i + 1));
    }
}
