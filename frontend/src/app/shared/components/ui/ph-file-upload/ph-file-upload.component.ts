
import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'ph-file-upload',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div
      class="relative w-full"
      (dragover)="onDragOver($event)"
      (dragleave)="onDragLeave($event)"
      (drop)="onDrop($event)"
    >
      <label
        [for]="inputId"
        class="flex flex-col items-center justify-center w-full h-48 rounded-xl border-2 border-dashed transition-all cursor-pointer bg-slate-800/20"
        [class.border-brand-blue]="isDragging()"
        [class.bg-brand-blue]="isDragging()"
        [class.bg-opacity-10]="isDragging()"
        [class.border-slate-700]="!isDragging()"
      >
        <div class="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
          @if (isDragging()) {
             <div class="animate-bounce mb-3 text-brand-blue">
               <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
             </div>
             <p class="text-sm font-semibold text-brand-blue">Drop files here</p>
          } @else {
             <svg class="w-10 h-10 mb-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
             <p class="mb-2 text-sm text-slate-400"><span class="font-semibold text-white">Click to upload</span> or drag and drop</p>
             <p class="text-xs text-slate-500">{{ acceptLabel() }}</p>
          }
        </div>
        <input 
          [id]="inputId" 
          type="file" 
          class="hidden" 
          [accept]="accept()"
          [multiple]="multiple()"
          (change)="onFileSelect($event)" 
        />
      </label>
    </div>

    <!-- File List Preview -->
    @if (files().length > 0) {
      <div class="mt-4 space-y-2">
        @for (file of files(); track file.name) {
          <div class="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700/50">
             <div class="flex items-center gap-3 overflow-hidden">
               <div class="w-8 h-8 rounded bg-slate-700 flex items-center justify-center flex-shrink-0">
                 <svg class="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 011.414.414l5 5a1 1 0 01.414 1.414V19a2 2 0 01-2 2z" /></svg>
               </div>
               <div class="min-w-0">
                 <p class="text-sm font-medium text-white truncate">{{ file.name }}</p>
                 <p class="text-xs text-slate-500">{{ formatSize(file.size) }}</p>
               </div>
             </div>
             <button (click)="removeFile(file)" class="p-1 text-slate-500 hover:text-red-400 transition-colors">
               <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
             </button>
          </div>
        }
      </div>
    }
  `,
})
export class PhFileUploadComponent {
    inputId = 'file-upload-' + Math.random().toString(36).slice(2, 9);

    accept = input('*');
    acceptLabel = input('SVG, PNG, JPG or GIF (MAX. 800x400px)');
    multiple = input(false);

    filesSelected = output<File[]>();

    isDragging = signal(false);
    files = signal<File[]>([]);

    onDragOver(e: DragEvent) {
        e.preventDefault();
        e.stopPropagation();
        this.isDragging.set(true);
    }

    onDragLeave(e: DragEvent) {
        e.preventDefault();
        e.stopPropagation();
        this.isDragging.set(false);
    }

    onDrop(e: DragEvent) {
        e.preventDefault();
        e.stopPropagation();
        this.isDragging.set(false);

        if (e.dataTransfer?.files) {
            this.handleFiles(Array.from(e.dataTransfer.files));
        }
    }

    onFileSelect(e: Event) {
        const input = e.target as HTMLInputElement;
        if (input.files) {
            this.handleFiles(Array.from(input.files));
        }
    }

    handleFiles(newFiles: File[]) {
        if (this.multiple()) {
            this.files.update(current => [...current, ...newFiles]);
        } else {
            this.files.set([newFiles[0]]);
        }
        this.filesSelected.emit(this.files());
    }

    removeFile(file: File) {
        this.files.update(current => current.filter(f => f !== file));
        this.filesSelected.emit(this.files());
    }

    formatSize(bytes: number): string {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }
}
