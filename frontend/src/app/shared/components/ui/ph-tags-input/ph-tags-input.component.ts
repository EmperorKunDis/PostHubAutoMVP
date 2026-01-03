
import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';

let tagsInputIdCounter = 0;

@Component({
    selector: 'ph-tags-input',
    standalone: true,
    imports: [CommonModule, FormsModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: PhTagsInputComponent,
            multi: true
        }
    ],
    template: `
    <div class="w-full">
      @if (label()) {
        <label [attr.for]="inputId" class="block text-sm font-medium text-slate-300 mb-1.5">{{ label() }}</label>
      }

      <div
        class="flex flex-wrap items-center gap-2 p-2 rounded-xl border border-slate-700 bg-slate-800/50 focus-within:ring-2 focus-within:ring-brand-blue/50 focus-within:border-brand-blue/50 transition-all min-h-[46px]"
        [class.opacity-60]="disabled()"
        role="group"
        [attr.aria-labelledby]="label() ? inputId + '-label' : null"
      >
        <!-- Tags -->
        @for (tag of tags(); track tag) {
          <span class="inline-flex items-center px-2.5 py-1 rounded-lg text-sm bg-brand-blue/20 text-brand-blue border border-brand-blue/20 animate-fade-in">
            {{ tag }}
            <button
              type="button"
              class="ml-1.5 text-brand-blue/70 hover:text-white focus:outline-none"
              (click)="removeTag(tag); $event.stopPropagation()"
              [disabled]="disabled()"
            >
              <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </span>
        }
        
        <!-- Input -->
        <input
          #inputRef
          type="text"
          [id]="inputId"
          class="flex-1 min-w-[120px] bg-transparent border-none text-white placeholder-slate-500 focus:ring-0 text-sm p-1"
          [placeholder]="tags().length === 0 ? placeholder() : ''"
          [disabled]="disabled()"
          [(ngModel)]="inputValue"
          (keydown.enter)="addTag($event)"
          (keydown.backspace)="onBackspace()"
          (blur)="onTouched()"
        />
      </div>
      
      @if (description()) {
        <p class="mt-1.5 text-xs text-slate-500">{{ description() }}</p>
      }
    </div>
  `,
    styles: [`
    .animate-fade-in { animation: fadeIn 0.2s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
  `]
})
export class PhTagsInputComponent implements ControlValueAccessor {
    label = input<string>();
    placeholder = input('Add tag...');
    description = input<string>();
    disabled = input(false);

    inputId = `ph-tags-input-${++tagsInputIdCounter}`;
    tags = signal<string[]>([]);
    inputValue = signal('');

    onChangeFn: (val: string[]) => void = () => { };
    onTouched: () => void = () => { };

    writeValue(val: string[]): void {
        if (val) {
            this.tags.set([...val]);
        } else {
            this.tags.set([]);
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

    addTag(event: Event): void {
        event.preventDefault();
        const val = this.inputValue().trim();
        if (val && !this.tags().includes(val)) {
            this.tags.update(tags => [...tags, val]);
            this.onChangeFn(this.tags());
            this.inputValue.set('');
        }
    }

    removeTag(tag: string): void {
        if (this.disabled()) return;
        this.tags.update(tags => tags.filter(t => t !== tag));
        this.onChangeFn(this.tags());
    }

    onBackspace(): void {
        if (!this.inputValue() && this.tags().length > 0) {
            const lastTag = this.tags()[this.tags().length - 1];
            this.removeTag(lastTag);
        }
    }
}
