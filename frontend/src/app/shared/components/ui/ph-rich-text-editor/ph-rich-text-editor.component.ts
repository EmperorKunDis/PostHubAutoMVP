
import { ChangeDetectionStrategy, Component, input, output, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'ph-rich-text-editor',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="rounded-xl border border-slate-700 bg-slate-800/30 overflow-hidden focus-within:ring-2 focus-within:ring-brand-blue/50 transition-all">
      <!-- Toolbar -->
      <div class="flex items-center gap-1 p-2 border-b border-slate-700 bg-slate-800/80 backdrop-blur-sm">
        <button type="button" (click)="exec('bold')" class="p-1.5 rounded hover:bg-slate-700 text-slate-300 hover:text-white" title="Bold">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 12h8a4 4 0 100-8H6v8zm0 0h8a4 4 0 110 8H6v-8z" /></svg>
        </button>
        <button type="button" (click)="exec('italic')" class="p-1.5 rounded hover:bg-slate-700 text-slate-300 hover:text-white" title="Italic">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
        </button>
        <button type="button" (click)="exec('underline')" class="p-1.5 rounded hover:bg-slate-700 text-slate-300 hover:text-white" title="Underline">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" /></svg>
        </button>
        <div class="w-px h-4 bg-slate-700 mx-1"></div>
        <button type="button" (click)="exec('insertUnorderedList')" class="p-1.5 rounded hover:bg-slate-700 text-slate-300 hover:text-white" title="Bullet List">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
        <button type="button" (click)="exec('insertOrderedList')" class="p-1.5 rounded hover:bg-slate-700 text-slate-300 hover:text-white" title="Numbered List">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" /></svg>
        </button>
      </div>

      <!-- Editor Area -->
      <div 
        #editor
        contenteditable="true"
        class="min-h-[150px] p-4 text-slate-200 outline-none rich-text prose prose-invert prose-sm max-w-none"
        [innerText]="initialValue()"
        (input)="onInput()"
      ></div>
    </div>
  `,
    styles: [`
    /* Basic prose styles for the contenteditable area since Tailwind prose might not be fully configured */
    .rich-text :host ::ng-deep ul { list-style-type: disc; padding-left: 1.5rem; }
    .rich-text :host ::ng-deep ol { list-style-type: decimal; padding-left: 1.5rem; }
    .rich-text :host ::ng-deep b, .rich-text :host ::ng-deep strong { font-weight: bold; }
    .rich-text :host ::ng-deep i, .rich-text :host ::ng-deep em { font-style: italic; }
  `]
})
export class PhRichTextEditorComponent {
    initialValue = input('');
    placeholder = input('Start typing...');

    valueChange = output<string>();

    @ViewChild('editor') editor!: ElementRef<HTMLDivElement>;

    exec(command: string, value: string = '') {
        document.execCommand(command, false, value);
        this.onInput();
        this.editor.nativeElement.focus();
    }

    onInput() {
        this.valueChange.emit(this.editor.nativeElement.innerHTML);
    }
}
