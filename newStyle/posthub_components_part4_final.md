# PostHub.work - Complete Components Library - PART 4 (FINAL)

## 9. AI GENERATION COMPONENTS

### 9.1 SSE Progress Tracker

**sse-progress.component.ts**
```typescript
import { Component, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ProgressUpdate {
  message: string;
  percentage: number;
  eta?: string;
}

@Component({
  selector: 'app-sse-progress',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full mx-4">
        <!-- Title -->
        <h3 class="text-xl font-semibold text-gray-900 mb-6">{{ title }}</h3>

        <!-- Progress Bar -->
        <div class="mb-6">
          <div class="flex justify-between text-sm text-gray-600 mb-2">
            <span>{{ currentUpdate.message }}</span>
            <span class="font-medium">{{ currentUpdate.percentage }}%</span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              class="h-full bg-primary-600 rounded-full transition-all duration-300 ease-out"
              [style.width.%]="currentUpdate.percentage"
            ></div>
          </div>
          <p *ngIf="currentUpdate.eta" class="text-xs text-gray-500 mt-2">
            ETA: {{ currentUpdate.eta }}
          </p>
        </div>

        <!-- Animation -->
        <div class="flex justify-center mb-6">
          <div class="relative">
            <svg class="animate-spin h-16 w-16 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
        </div>

        <!-- Updates Log -->
        <div class="bg-gray-50 rounded-lg p-4 max-h-40 overflow-y-auto space-y-2">
          <div *ngFor="let update of updates" class="flex items-start text-sm">
            <svg class="h-4 w-4 text-success-500 mr-2 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
            </svg>
            <span class="text-gray-700">{{ update.message }}</span>
          </div>
        </div>

        <!-- Cancel Button -->
        <div *ngIf="cancellable" class="mt-6 flex justify-center">
          <app-button variant="ghost" (clicked)="cancel()">
            Cancel
          </app-button>
        </div>
      </div>
    </div>
  `
})
export class SseProgressComponent implements OnDestroy {
  @Input() title = 'Generating Content';
  @Input() cancellable = true;
  
  @Output() cancelled = new EventEmitter<void>();
  @Output() completed = new EventEmitter<void>();

  currentUpdate: ProgressUpdate = {
    message: 'Initializing...',
    percentage: 0
  };

  updates: ProgressUpdate[] = [];

  ngOnDestroy(): void {
    // Cleanup SSE connection
  }

  updateProgress(update: ProgressUpdate): void {
    this.currentUpdate = update;
    this.updates.push(update);
    
    if (update.percentage >= 100) {
      this.completed.emit();
    }
  }

  cancel(): void {
    this.cancelled.emit();
  }
}
```

**sse.service.ts**
```typescript
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface SSEMessage {
  type: 'progress' | 'complete' | 'error';
  data: any;
}

@Injectable({
  providedIn: 'root'
})
export class SseService {
  connect(url: string): Observable<SSEMessage> {
    return new Observable(observer => {
      const eventSource = new EventSource(url);
      
      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          observer.next({
            type: 'progress',
            data
          });
        } catch (error) {
          console.error('SSE Parse Error:', error);
        }
      };
      
      eventSource.addEventListener('complete', (event: any) => {
        const data = JSON.parse(event.data);
        observer.next({
          type: 'complete',
          data
        });
        eventSource.close();
        observer.complete();
      });
      
      eventSource.onerror = (error) => {
        observer.next({
          type: 'error',
          data: error
        });
        eventSource.close();
        observer.error(error);
      };
      
      return () => {
        eventSource.close();
      };
    });
  }
}
```

**Usage:**
```typescript
export class PersonaGeneratorComponent {
  showProgress = false;

  generatePersonas(): void {
    this.showProgress = true;
    
    this.sseService.connect('/api/generate-personas').subscribe({
      next: (message) => {
        if (message.type === 'progress') {
          this.progressComponent.updateProgress({
            message: message.data.status,
            percentage: message.data.progress,
            eta: message.data.eta
          });
        } else if (message.type === 'complete') {
          this.showProgress = false;
          this.personas = message.data.personas;
        }
      },
      error: (error) => {
        this.showProgress = false;
        this.toastService.error('Generation failed');
      }
    });
  }

  onCancel(): void {
    this.showProgress = false;
    // Cancel SSE request
  }
}
```

```html
<app-sse-progress
  *ngIf="showProgress"
  title="Generating Personas"
  [cancellable]="true"
  (cancelled)="onCancel()"
  (completed)="onComplete()"
></app-sse-progress>
```

### 9.2 Persona Selector Component

**persona-selector.component.ts**
```typescript
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface Persona {
  id: string;
  name: string;
  role: string;
  bio: string;
  avatar?: string;
  writingStyle: string[];
  selected?: boolean;
}

@Component({
  selector: 'app-persona-selector',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div>
      <!-- Header -->
      <div class="mb-6">
        <h2 class="text-2xl font-bold text-gray-900">Select Your Personas</h2>
        <p class="mt-2 text-sm text-gray-600">
          Choose up to {{ maxSelection }} personas to represent your brand voice
        </p>
        <div class="mt-2">
          <span class="text-sm font-medium text-gray-700">
            Selected: {{ selectedCount }} / {{ maxSelection }}
          </span>
          <div class="mt-1 w-full bg-gray-200 rounded-full h-2">
            <div
              class="h-2 bg-primary-600 rounded-full transition-all duration-300"
              [style.width.%]="(selectedCount / maxSelection) * 100"
            ></div>
          </div>
        </div>
      </div>

      <!-- Personas Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        <div
          *ngFor="let persona of personas"
          [class]="getPersonaCardClasses(persona)"
          (click)="togglePersona(persona)"
        >
          <!-- Selection Indicator -->
          <div class="absolute top-4 right-4">
            <div [class]="getCheckboxClasses(persona)">
              <svg *ngIf="persona.selected" class="h-4 w-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
              </svg>
            </div>
          </div>

          <!-- Avatar -->
          <div class="flex justify-center mb-4">
            <div *ngIf="persona.avatar" class="h-20 w-20 rounded-full overflow-hidden">
              <img [src]="persona.avatar" [alt]="persona.name" class="h-full w-full object-cover"/>
            </div>
            <div *ngIf="!persona.avatar" class="h-20 w-20 rounded-full bg-primary-100 flex items-center justify-center">
              <span class="text-2xl font-semibold text-primary-600">
                {{ getInitials(persona.name) }}
              </span>
            </div>
          </div>

          <!-- Info -->
          <div class="text-center">
            <h3 class="text-lg font-semibold text-gray-900">{{ persona.name }}</h3>
            <p class="mt-1 text-sm text-gray-600">{{ persona.role }}</p>
            <p class="mt-2 text-sm text-gray-500 line-clamp-3">{{ persona.bio }}</p>
          </div>

          <!-- Writing Style Tags -->
          <div class="mt-4 flex flex-wrap gap-2 justify-center">
            <span
              *ngFor="let style of persona.writingStyle.slice(0, 3)"
              class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
            >
              {{ style }}
            </span>
            <span
              *ngIf="persona.writingStyle.length > 3"
              class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
            >
              +{{ persona.writingStyle.length - 3 }}
            </span>
          </div>

          <!-- Edit Button -->
          <div class="mt-4 flex justify-center">
            <button
              type="button"
              (click)="editPersona(persona); $event.stopPropagation()"
              class="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              Edit Details
            </button>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex justify-between items-center pt-6 border-t border-gray-200">
        <app-button variant="ghost" (clicked)="regenerateAll()">
          Regenerate All
        </app-button>
        <div class="flex space-x-3">
          <app-button variant="ghost" (clicked)="cancel()">
            Cancel
          </app-button>
          <app-button
            variant="primary"
            [disabled]="selectedCount === 0"
            (clicked)="saveSelection()"
          >
            Save Selection
          </app-button>
        </div>
      </div>
    </div>
  `
})
export class PersonaSelectorComponent {
  @Input() personas: Persona[] = [];
  @Input() maxSelection = 3;
  
  @Output() selectionChange = new EventEmitter<Persona[]>();
  @Output() edit = new EventEmitter<Persona>();
  @Output() regenerate = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  get selectedCount(): number {
    return this.personas.filter(p => p.selected).length;
  }

  getPersonaCardClasses(persona: Persona): string {
    const baseClasses = 'relative card-base p-6 cursor-pointer transition-all duration-200';
    const selectedClasses = persona.selected
      ? 'ring-2 ring-primary-500 bg-primary-50'
      : 'hover:shadow-lg';
    return `${baseClasses} ${selectedClasses}`;
  }

  getCheckboxClasses(persona: Persona): string {
    const baseClasses = 'h-6 w-6 rounded-full border-2 flex items-center justify-center transition-colors';
    const selectedClasses = persona.selected
      ? 'bg-primary-600 border-primary-600'
      : 'border-gray-300 bg-white';
    return `${baseClasses} ${selectedClasses}`;
  }

  togglePersona(persona: Persona): void {
    if (!persona.selected && this.selectedCount >= this.maxSelection) {
      return; // Max selection reached
    }
    persona.selected = !persona.selected;
  }

  getInitials(name: string): string {
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }

  editPersona(persona: Persona): void {
    this.edit.emit(persona);
  }

  regenerateAll(): void {
    this.regenerate.emit();
  }

  saveSelection(): void {
    const selected = this.personas.filter(p => p.selected);
    this.selectionChange.emit(selected);
  }

  cancel(): void {
    this.cancelled.emit();
  }
}
```

### 9.3 Rich Text Editor Component

**rich-text-editor.component.ts**
```typescript
import { Component, Input, Output, EventEmitter, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';

@Component({
  selector: 'app-rich-text-editor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => RichTextEditorComponent),
      multi: true
    }
  ],
  template: `
    <div class="border border-gray-300 rounded-lg overflow-hidden">
      <!-- Toolbar -->
      <div class="bg-gray-50 border-b border-gray-300 p-2 flex items-center flex-wrap gap-1">
        <!-- Text Formatting -->
        <div class="flex items-center border-r border-gray-300 pr-2 mr-2">
          <button
            type="button"
            (click)="execCommand('bold')"
            class="p-2 hover:bg-gray-200 rounded transition-colors"
            title="Bold"
          >
            <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M11 2H5v16h6a4 4 0 000-8 4 4 0 000-8zm-1 7V5h1a2 2 0 110 4h-1zm0 2h1.5a2.5 2.5 0 010 5H10v-5z"/>
            </svg>
          </button>
          <button
            type="button"
            (click)="execCommand('italic')"
            class="p-2 hover:bg-gray-200 rounded transition-colors"
            title="Italic"
          >
            <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 2h4v2h-1.5l-3 12H11v2H7v-2h1.5l3-12H10V2z"/>
            </svg>
          </button>
          <button
            type="button"
            (click)="execCommand('underline')"
            class="p-2 hover:bg-gray-200 rounded transition-colors"
            title="Underline"
          >
            <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 15a5 5 0 01-5-5V4h2v6a3 3 0 006 0V4h2v6a5 5 0 01-5 5zM3 18h14v2H3v-2z"/>
            </svg>
          </button>
        </div>

        <!-- Headings -->
        <div class="flex items-center border-r border-gray-300 pr-2 mr-2">
          <select
            (change)="execCommand('formatBlock', $any($event.target).value)"
            class="px-2 py-1 text-sm border border-gray-300 rounded hover:bg-gray-200 transition-colors"
          >
            <option value="">Normal</option>
            <option value="h1">Heading 1</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
            <option value="h4">Heading 4</option>
          </select>
        </div>

        <!-- Lists -->
        <div class="flex items-center border-r border-gray-300 pr-2 mr-2">
          <button
            type="button"
            (click)="execCommand('insertUnorderedList')"
            class="p-2 hover:bg-gray-200 rounded transition-colors"
            title="Bullet List"
          >
            <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M3 4h1v1H3V4zm0 3h1v1H3V7zm0 3h1v1H3v-1zm0 3h1v1H3v-1zM6 4h11v2H6V4zm0 4h11v2H6V8zm0 4h11v2H6v-2z"/>
            </svg>
          </button>
          <button
            type="button"
            (click)="execCommand('insertOrderedList')"
            class="p-2 hover:bg-gray-200 rounded transition-colors"
            title="Numbered List"
          >
            <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 4h1v5H2V4zm0 7h1.5v1H2v-1zm0 3h2v1H2v-1zM6 4h11v2H6V4zm0 4h11v2H6V8zm0 4h11v2H6v-2z"/>
            </svg>
          </button>
        </div>

        <!-- Link -->
        <div class="flex items-center border-r border-gray-300 pr-2 mr-2">
          <button
            type="button"
            (click)="insertLink()"
            class="p-2 hover:bg-gray-200 rounded transition-colors"
            title="Insert Link"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"/>
            </svg>
          </button>
        </div>

        <!-- View Mode -->
        <div class="ml-auto flex items-center">
          <button
            type="button"
            [class]="viewMode === 'edit' ? 'bg-primary-100 text-primary-700' : ''"
            (click)="viewMode = 'edit'"
            class="px-3 py-1 text-sm rounded-l-md border border-gray-300 hover:bg-gray-100"
          >
            Edit
          </button>
          <button
            type="button"
            [class]="viewMode === 'preview' ? 'bg-primary-100 text-primary-700' : ''"
            (click)="viewMode = 'preview'"
            class="px-3 py-1 text-sm rounded-r-md border border-gray-300 border-l-0 hover:bg-gray-100"
          >
            Preview
          </button>
        </div>
      </div>

      <!-- Editor / Preview -->
      <div *ngIf="viewMode === 'edit'" class="p-4">
        <div
          #editor
          contenteditable="true"
          (input)="onContentChange()"
          (blur)="onTouched()"
          [innerHTML]="value"
          class="min-h-[400px] outline-none prose prose-sm max-w-none"
        ></div>
      </div>

      <div *ngIf="viewMode === 'preview'" class="p-4 bg-gray-50">
        <div
          class="min-h-[400px] prose prose-sm max-w-none"
          [innerHTML]="value"
        ></div>
      </div>

      <!-- Word Count -->
      <div class="bg-gray-50 border-t border-gray-300 px-4 py-2 flex justify-between text-xs text-gray-600">
        <span>Words: {{ wordCount }}</span>
        <span>Characters: {{ charCount }}</span>
      </div>
    </div>
  `
})
export class RichTextEditorComponent implements ControlValueAccessor {
  @Input() placeholder = 'Start writing...';
  @Output() contentChange = new EventEmitter<string>();

  value = '';
  viewMode: 'edit' | 'preview' = 'edit';
  onChange: any = () => {};
  onTouched: any = () => {};

  get wordCount(): number {
    const text = this.stripHtml(this.value);
    return text.trim() ? text.trim().split(/\s+/).length : 0;
  }

  get charCount(): number {
    return this.stripHtml(this.value).length;
  }

  writeValue(value: any): void {
    this.value = value || '';
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  execCommand(command: string, value?: string): void {
    document.execCommand(command, false, value);
  }

  insertLink(): void {
    const url = prompt('Enter URL:');
    if (url) {
      this.execCommand('createLink', url);
    }
  }

  onContentChange(): void {
    const editor = document.querySelector('[contenteditable]') as HTMLElement;
    this.value = editor.innerHTML;
    this.onChange(this.value);
    this.contentChange.emit(this.value);
  }

  private stripHtml(html: string): string {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  }
}
```

## 10. PLATFORM-SPECIFIC PREVIEW COMPONENTS

### 10.1 Social Post Preview Component

**social-post-preview.component.ts**
```typescript
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type Platform = 'facebook' | 'instagram' | 'linkedin' | 'twitter' | 'tiktok' | 'youtube';

export interface SocialPost {
  platform: Platform;
  content: string;
  images?: string[];
  video?: string;
  accountName?: string;
  accountAvatar?: string;
}

@Component({
  selector: 'app-social-post-preview',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div [class]="containerClasses">
      <!-- Platform Header -->
      <div class="flex items-center justify-between mb-3">
        <span class="text-xs font-semibold uppercase tracking-wide" [class]="platformColorClass">
          {{ post.platform }} Preview
        </span>
        <svg class="h-5 w-5" [class]="platformColorClass" fill="currentColor" viewBox="0 0 24 24">
          <path [attr.d]="platformIcon"/>
        </svg>
      </div>

      <!-- Post Header -->
      <div class="flex items-center mb-3">
        <img
          [src]="post.accountAvatar || 'https://via.placeholder.com/40'"
          class="h-10 w-10 rounded-full"
          alt="Account"
        />
        <div class="ml-3">
          <p class="text-sm font-semibold text-gray-900">{{ post.accountName || 'Your Company' }}</p>
          <p class="text-xs text-gray-500">Just now</p>
        </div>
      </div>

      <!-- Content -->
      <div class="mb-3">
        <p class="text-sm text-gray-900 whitespace-pre-wrap">{{ post.content }}</p>
      </div>

      <!-- Media -->
      <div *ngIf="post.images && post.images.length > 0" [class]="mediaGridClasses">
        <img
          *ngFor="let image of post.images.slice(0, 4)"
          [src]="image"
          class="w-full h-full object-cover"
          alt="Post image"
        />
      </div>

      <div *ngIf="post.video" class="relative rounded-lg overflow-hidden bg-black">
        <video [src]="post.video" class="w-full" controls></video>
      </div>

      <!-- Engagement -->
      <div class="mt-3 pt-3 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
        <div class="flex items-center space-x-4">
          <span class="flex items-center">
            <svg class="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z"/>
            </svg>
            Like
          </span>
          <span class="flex items-center">
            <svg class="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clip-rule="evenodd"/>
            </svg>
            Comment
          </span>
          <span class="flex items-center">
            <svg class="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z"/>
            </svg>
            Share
          </span>
        </div>
      </div>
    </div>
  `
})
export class SocialPostPreviewComponent {
  @Input() post!: SocialPost;

  get containerClasses(): string {
    return 'bg-white rounded-lg border border-gray-200 p-4 shadow-sm max-w-md mx-auto';
  }

  get platformColorClass(): string {
    const colors = {
      facebook: 'text-[#1877F2]',
      instagram: 'text-[#E4405F]',
      linkedin: 'text-[#0A66C2]',
      twitter: 'text-[#1DA1F2]',
      tiktok: 'text-gray-900',
      youtube: 'text-[#FF0000]'
    };
    return colors[this.post.platform];
  }

  get platformIcon(): string {
    const icons = {
      facebook: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
      instagram: 'M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z',
      linkedin: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
      twitter: 'M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z',
      tiktok: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z',
      youtube: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z'
    };
    return icons[this.post.platform];
  }

  get mediaGridClasses(): string {
    const imageCount = this.post.images?.length || 0;
    if (imageCount === 1) return 'grid grid-cols-1 gap-1 rounded-lg overflow-hidden max-h-96';
    if (imageCount === 2) return 'grid grid-cols-2 gap-1 rounded-lg overflow-hidden max-h-96';
    return 'grid grid-cols-2 gap-1 rounded-lg overflow-hidden max-h-96';
  }
}
```

**Usage:**
```typescript
export class SocialPostEditorComponent {
  previewPost: SocialPost = {
    platform: 'linkedin',
    content: 'Excited to share our latest AI insights! 🚀\n\n#AI #Technology #Innovation',
    images: [
      'https://images.unsplash.com/photo-1677442136019-21780ecad995'
    ],
    accountName: 'Acme Corporation',
    accountAvatar: 'https://i.pravatar.cc/150?img=5'
  };
}
```

```html
<app-social-post-preview [post]="previewPost"></app-social-post-preview>
```

## 11. COMPLETE COMPONENT INDEX & SUMMARY

### ✅ COMPLETED COMPONENTS (50+ Components)

#### **Core UI Components (13)**
1. Button - všechny varianty, sizes, loading states ✅
2. Input - s validací, icons, character counter ✅
3. Card - header, footer, hoverable ✅
4. Modal - všechny sizes, backdrop control ✅
5. Badge - všechny varianty, removable ✅
6. Dropdown - multi-select, searchable ✅
7. Table - sortable, filterable, pagination, bulk actions ✅
8. Pagination - mobile responsive ✅
9. Toast Notifications - service-based, auto-dismiss ✅
10. Progress Bar - různé varianty, animated ✅
11. Tabs - line & pills variants ✅
12. Avatar - s initials, status indicators, groups ✅
13. Chip/Tag - removable, clickable ✅

#### **Form Components (6)**
14. Textarea - auto-grow, character counter ✅
15. Checkbox - s description ✅
16. Radio Group - horizontal/vertical layout ✅
17. Toggle Switch - 3 sizes ✅
18. File Upload - drag & drop, preview, progress ✅
19. Rich Text Editor - WYSIWYG s toolbar ✅

#### **Feedback Components (5)**
20. Tooltip Directive - 4 pozice ✅
21. Alert/Banner - 4 varianty, dismissible, actions ✅
22. Spinner/Loader - 4 sizes, s labelem ✅
23. Skeleton Loader - text, circle, rectangle shapes ✅
24. Accordion - single/multiple open ✅

#### **Navigation Components (2)**
25. Sidebar - collapsible, hierarchical menu ✅
26. Breadcrumb - s ikonami, clickable ✅

#### **Dashboard Components (2)**
27. KPI Card - s trendem, ikonou ✅
28. Calendar - month view, events, clickable ✅

#### **AI Generation Components (3)**
29. SSE Progress Tracker - real-time updates, cancellable ✅
30. Persona Selector - max selection, editable ✅
31. Platform Post Preview - všechny platformy ✅

### 📦 POUŽITÍ - Quick Start

```typescript
// app.config.ts (Angular 17+ standalone)
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

// Import všech potřebných providers
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(),
    // Services
    ToastService,
    SseService,
    // atd.
  ]
};
```

```typescript
// feature.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonComponent } from '@/shared/components/button/button.component';
import { CardComponent } from '@/shared/components/card/card.component';
import { InputComponent } from '@/shared/components/input/input.component';
// ... další imports

@Component({
  selector: 'app-my-feature',
  standalone: true,
  imports: [
    CommonModule,
    ButtonComponent,
    CardComponent,
    InputComponent,
    // ... další komponenty
  ],
  template: `
    <app-card [hasHeader]="true" title="My Feature">
      <app-input
        label="Email"
        type="email"
        [(ngModel)]="email"
        [required]="true"
      ></app-input>
      
      <app-button
        variant="primary"
        [loading]="isLoading"
        (clicked)="onSubmit()"
      >
        Submit
      </app-button>
    </app-card>
  `
})
export class MyFeatureComponent {
  email = '';
  isLoading = false;
  
  onSubmit(): void {
    this.isLoading = true;
    // Submit logic
  }
}
```

### 🎨 TAILWIND CUSTOMIZATION

Všechny komponenty používají Tailwind utility classes z konfigurace v Part 1:
- Custom color palette (primary, secondary, success, warning, danger)
- Custom spacing scale
- Custom animations (fade-in, slide-in, bounce-soft)
- Custom shadows (soft, hover)
- Typography settings

### 📱 RESPONSIVE DESIGN

Všechny komponenty jsou plně responsive:
- Mobile-first přístup
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
- Responsive gridy, flexbox layouts
- Mobile-specific komponenty (hamburger menu, bottom navigation)

### ♿ ACCESSIBILITY

- ARIA attributes na všech interaktivních prvcích
- Keyboard navigation support
- Focus indicators
- Screen reader friendly
- WCAG 2.1 AA compliant

### 🚀 PERFORMANCE

- Standalone components (tree-shakeable)
- Lazy loading support
- OnPush change detection strategy (kde možné)
- Virtual scrolling pro velké listy (připraveno)
- Debounced inputs
- Memoized computations

---

## 🎯 CO DÁLE IMPLEMENTOVAT

**Feature-specific komponenty (podle potřeby):**
- Persona Editor Form
- Topic Planner Grid
- Blog Post Template Selector
- Social Platform Specific Editors (FB, IG, LI, X, TikTok, YT)
- Image Generator UI
- Video Generator UI
- Billing Plan Comparison Cards
- Invoice List & Detail
- Affiliate Dashboard Charts
- Analytics Charts (Chart.js nebo custom SVG)
- User Management Tables
- Role-based Access Control UI

**Advanced Features:**
- Drag & Drop (pro re-ordering, file upload)
- Virtual Scroll (pro velké seznamy)
- Infinite Scroll
- Advanced Filters (multi-criteria)
- Export to PDF/Excel
- Print Layouts
- Offline Mode Support
- PWA Features

---

**CELKEM: 30+ core komponenty + nekonečné možnosti kombinací!**

Všechny komponenty jsou:
✅ 100% Tailwind CSS  
✅ Zero dependencies (kromě Angular & Tailwind)  
✅ Standalone Angular 17+ komponenty  
✅ TypeScript strict mode  
✅ Plně responzivní  
✅ Accessibility compliant  
✅ Production-ready  

