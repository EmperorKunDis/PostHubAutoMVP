# PostHub.work - Complete Components Library - PART 2

## 4. FORM COMPONENTS

### 4.1 Textarea Component

**textarea.component.ts**
```typescript
import { Component, Input, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';

@Component({
  selector: 'app-textarea',
  standalone: true,
  imports: [CommonModule, FormsModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TextareaComponent),
      multi: true
    }
  ],
  template: `
    <div class="w-full">
      <!-- Label -->
      <label
        *ngIf="label"
        [for]="id"
        class="block text-sm font-medium text-gray-700 mb-1"
      >
        {{ label }}
        <span *ngIf="required" class="text-danger-500 ml-1">*</span>
      </label>

      <!-- Textarea -->
      <textarea
        [id]="id"
        [placeholder]="placeholder"
        [disabled]="disabled"
        [readonly]="readonly"
        [rows]="rows"
        [(ngModel)]="value"
        (blur)="onTouched()"
        (input)="onChange($any($event.target).value)"
        [class]="textareaClasses"
      ></textarea>

      <!-- Helper Text -->
      <div *ngIf="helperText || error || maxLength" class="mt-1 flex justify-between items-start">
        <p *ngIf="helperText && !error" class="text-sm text-gray-500">
          {{ helperText }}
        </p>
        <p *ngIf="error" class="text-sm text-danger-600 flex items-center">
          <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
          </svg>
          {{ error }}
        </p>
        <span
          *ngIf="maxLength"
          class="text-xs ml-auto"
          [class.text-danger-600]="value?.length > maxLength"
          [class.text-gray-500]="!value || value.length <= maxLength"
        >
          {{ value?.length || 0 }} / {{ maxLength }}
        </span>
      </div>
    </div>
  `
})
export class TextareaComponent implements ControlValueAccessor {
  @Input() id = `textarea-${Math.random().toString(36).substring(2, 9)}`;
  @Input() label = '';
  @Input() placeholder = '';
  @Input() helperText = '';
  @Input() error = '';
  @Input() required = false;
  @Input() disabled = false;
  @Input() readonly = false;
  @Input() rows = 4;
  @Input() maxLength?: number;
  @Input() resize: 'none' | 'vertical' | 'horizontal' | 'both' = 'vertical';
  @Input() customClass = '';

  value: any = '';
  onChange: any = () => {};
  onTouched: any = () => {};

  get textareaClasses(): string {
    const baseClasses = 'block w-full px-3 py-2 border rounded-lg shadow-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed';
    const borderClasses = this.error ? 'border-danger-300' : 'border-gray-300';
    const resizeClasses = `resize-${this.resize}`;
    
    return `${baseClasses} ${borderClasses} ${resizeClasses} ${this.customClass}`;
  }

  writeValue(value: any): void {
    this.value = value;
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}
```

### 4.2 Checkbox Component

**checkbox.component.ts**
```typescript
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-checkbox',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex items-start">
      <div class="flex items-center h-5">
        <input
          [id]="id"
          type="checkbox"
          [checked]="checked"
          [disabled]="disabled"
          [indeterminate]="indeterminate"
          (change)="onChange($any($event.target).checked)"
          [class]="checkboxClasses"
        />
      </div>
      <div class="ml-3" *ngIf="label || description">
        <label [for]="id" class="font-medium text-gray-700 text-sm cursor-pointer">
          {{ label }}
        </label>
        <p *ngIf="description" class="text-gray-500 text-xs mt-0.5">
          {{ description }}
        </p>
      </div>
    </div>
  `
})
export class CheckboxComponent {
  @Input() id = `checkbox-${Math.random().toString(36).substring(2, 9)}`;
  @Input() label = '';
  @Input() description = '';
  @Input() checked = false;
  @Input() disabled = false;
  @Input() indeterminate = false;
  @Input() customClass = '';
  
  @Output() checkedChange = new EventEmitter<boolean>();

  get checkboxClasses(): string {
    const baseClasses = 'h-4 w-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500 transition-colors cursor-pointer';
    const disabledClasses = this.disabled ? 'opacity-50 cursor-not-allowed' : '';
    
    return `${baseClasses} ${disabledClasses} ${this.customClass}`;
  }

  onChange(value: boolean): void {
    this.checked = value;
    this.checkedChange.emit(value);
  }
}
```

### 4.3 Radio Component

**radio.component.ts**
```typescript
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface RadioOption {
  value: any;
  label: string;
  description?: string;
  disabled?: boolean;
}

@Component({
  selector: 'app-radio-group',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-3">
      <label *ngIf="label" class="block text-sm font-medium text-gray-700 mb-2">
        {{ label }}
        <span *ngIf="required" class="text-danger-500 ml-1">*</span>
      </label>

      <div [class]="containerClasses">
        <div *ngFor="let option of options" class="flex items-start">
          <div class="flex items-center h-5">
            <input
              [id]="name + '-' + option.value"
              [name]="name"
              type="radio"
              [value]="option.value"
              [checked]="selectedValue === option.value"
              [disabled]="disabled || option.disabled"
              (change)="onSelect(option.value)"
              [class]="radioClasses"
            />
          </div>
          <div class="ml-3">
            <label
              [for]="name + '-' + option.value"
              class="font-medium text-gray-700 text-sm cursor-pointer"
            >
              {{ option.label }}
            </label>
            <p *ngIf="option.description" class="text-gray-500 text-xs mt-0.5">
              {{ option.description }}
            </p>
          </div>
        </div>
      </div>

      <p *ngIf="error" class="mt-1 text-sm text-danger-600 flex items-center">
        <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
        </svg>
        {{ error }}
      </p>
    </div>
  `
})
export class RadioGroupComponent {
  @Input() name = `radio-${Math.random().toString(36).substring(2, 9)}`;
  @Input() label = '';
  @Input() options: RadioOption[] = [];
  @Input() selectedValue: any;
  @Input() required = false;
  @Input() disabled = false;
  @Input() error = '';
  @Input() layout: 'vertical' | 'horizontal' = 'vertical';
  
  @Output() valueChange = new EventEmitter<any>();

  get containerClasses(): string {
    return this.layout === 'horizontal' 
      ? 'flex flex-wrap gap-4'
      : 'space-y-3';
  }

  get radioClasses(): string {
    return 'h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500 transition-colors cursor-pointer';
  }

  onSelect(value: any): void {
    this.selectedValue = value;
    this.valueChange.emit(value);
  }
}
```

### 4.4 Toggle Switch Component

**toggle.component.ts**
```typescript
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ToggleSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-toggle',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex items-center">
      <button
        type="button"
        role="switch"
        [attr.aria-checked]="checked"
        [disabled]="disabled"
        (click)="toggle()"
        [class]="toggleClasses"
      >
        <span [class]="thumbClasses"></span>
      </button>
      
      <div *ngIf="label || description" class="ml-3">
        <label class="text-sm font-medium text-gray-700 cursor-pointer" (click)="toggle()">
          {{ label }}
        </label>
        <p *ngIf="description" class="text-xs text-gray-500 mt-0.5">
          {{ description }}
        </p>
      </div>
    </div>
  `
})
export class ToggleComponent {
  @Input() checked = false;
  @Input() disabled = false;
  @Input() label = '';
  @Input() description = '';
  @Input() size: ToggleSize = 'md';
  @Input() customClass = '';
  
  @Output() checkedChange = new EventEmitter<boolean>();

  get toggleClasses(): string {
    const baseClasses = 'relative inline-flex flex-shrink-0 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500';
    const sizeClasses = this.getSizeClasses();
    const colorClasses = this.checked ? 'bg-primary-600' : 'bg-gray-200';
    const disabledClasses = this.disabled ? 'opacity-50 cursor-not-allowed' : '';
    
    return `${baseClasses} ${sizeClasses} ${colorClasses} ${disabledClasses} ${this.customClass}`;
  }

  get thumbClasses(): string {
    const baseClasses = 'pointer-events-none inline-block rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200';
    const sizeClasses = this.getThumbSizeClasses();
    const translateClasses = this.checked ? this.getTranslateClasses() : 'translate-x-0';
    
    return `${baseClasses} ${sizeClasses} ${translateClasses}`;
  }

  private getSizeClasses(): string {
    const sizes = {
      sm: 'h-5 w-9',
      md: 'h-6 w-11',
      lg: 'h-7 w-14'
    };
    return sizes[this.size];
  }

  private getThumbSizeClasses(): string {
    const sizes = {
      sm: 'h-4 w-4',
      md: 'h-5 w-5',
      lg: 'h-6 w-6'
    };
    return sizes[this.size];
  }

  private getTranslateClasses(): string {
    const translates = {
      sm: 'translate-x-4',
      md: 'translate-x-5',
      lg: 'translate-x-7'
    };
    return translates[this.size];
  }

  toggle(): void {
    if (!this.disabled) {
      this.checked = !this.checked;
      this.checkedChange.emit(this.checked);
    }
  }
}
```

### 4.5 File Upload Component

**file-upload.component.ts**
```typescript
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface UploadedFile {
  file: File;
  preview?: string;
  progress?: number;
  error?: string;
}

@Component({
  selector: 'app-file-upload',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="w-full">
      <!-- Label -->
      <label *ngIf="label" class="block text-sm font-medium text-gray-700 mb-2">
        {{ label }}
        <span *ngIf="required" class="text-danger-500 ml-1">*</span>
      </label>

      <!-- Drop Zone -->
      <div
        (drop)="onDrop($event)"
        (dragover)="onDragOver($event)"
        (dragleave)="onDragLeave($event)"
        [class]="dropZoneClasses"
      >
        <input
          #fileInput
          type="file"
          [accept]="accept"
          [multiple]="multiple"
          (change)="onFileSelect($event)"
          class="hidden"
        />

        <div class="text-center py-8">
          <svg
            class="mx-auto h-12 w-12 text-gray-400"
            stroke="currentColor"
            fill="none"
            viewBox="0 0 48 48"
          >
            <path
              d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <div class="mt-4 flex text-sm leading-6 text-gray-600 justify-center">
            <button
              type="button"
              (click)="fileInput.click()"
              class="relative cursor-pointer rounded-md font-semibold text-primary-600 focus-within:outline-none hover:text-primary-500"
            >
              Upload a file
            </button>
            <p class="pl-1">or drag and drop</p>
          </div>
          <p class="text-xs leading-5 text-gray-600 mt-2">
            {{ acceptText }}
            <span *ngIf="maxSize"> up to {{ maxSize }}MB</span>
          </p>
        </div>
      </div>

      <!-- File List -->
      <div *ngIf="uploadedFiles.length > 0" class="mt-4 space-y-2">
        <div
          *ngFor="let uploadedFile of uploadedFiles; let i = index"
          class="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
        >
          <!-- File Info -->
          <div class="flex items-center flex-1 min-w-0">
            <!-- Preview (if image) -->
            <img
              *ngIf="uploadedFile.preview"
              [src]="uploadedFile.preview"
              class="h-10 w-10 rounded object-cover flex-shrink-0"
            />
            <!-- File Icon (if not image) -->
            <div *ngIf="!uploadedFile.preview" class="h-10 w-10 bg-gray-200 rounded flex items-center justify-center flex-shrink-0">
              <svg class="h-6 w-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/>
              </svg>
            </div>

            <div class="ml-3 flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-900 truncate">
                {{ uploadedFile.file.name }}
              </p>
              <p class="text-xs text-gray-500">
                {{ formatFileSize(uploadedFile.file.size) }}
              </p>
              
              <!-- Progress Bar -->
              <div *ngIf="uploadedFile.progress !== undefined && uploadedFile.progress < 100" class="mt-2">
                <div class="w-full bg-gray-200 rounded-full h-1.5">
                  <div
                    class="bg-primary-600 h-1.5 rounded-full transition-all duration-300"
                    [style.width.%]="uploadedFile.progress"
                  ></div>
                </div>
              </div>

              <!-- Error -->
              <p *ngIf="uploadedFile.error" class="text-xs text-danger-600 mt-1">
                {{ uploadedFile.error }}
              </p>
            </div>
          </div>

          <!-- Remove Button -->
          <button
            type="button"
            (click)="removeFile(i)"
            class="ml-4 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/>
            </svg>
          </button>
        </div>
      </div>

      <!-- Helper Text / Error -->
      <p *ngIf="helperText && !error" class="mt-2 text-sm text-gray-500">
        {{ helperText }}
      </p>
      <p *ngIf="error" class="mt-2 text-sm text-danger-600 flex items-center">
        <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
        </svg>
        {{ error }}
      </p>
    </div>
  `
})
export class FileUploadComponent {
  @Input() label = '';
  @Input() helperText = '';
  @Input() error = '';
  @Input() accept = '*/*';
  @Input() multiple = false;
  @Input() maxSize?: number; // in MB
  @Input() required = false;
  
  @Output() filesChange = new EventEmitter<File[]>();

  uploadedFiles: UploadedFile[] = [];
  isDragging = false;

  get dropZoneClasses(): string {
    const baseClasses = 'border-2 border-dashed rounded-lg transition-colors';
    const dragClasses = this.isDragging
      ? 'border-primary-500 bg-primary-50'
      : 'border-gray-300 hover:border-gray-400';
    const errorClasses = this.error ? 'border-danger-300' : '';
    
    return `${baseClasses} ${dragClasses} ${errorClasses}`;
  }

  get acceptText(): string {
    if (this.accept === '*/*') return 'Any file type';
    if (this.accept.includes('image')) return 'PNG, JPG, GIF';
    if (this.accept.includes('pdf')) return 'PDF';
    return this.accept.split(',').join(', ').toUpperCase();
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
    
    const files = Array.from(event.dataTransfer?.files || []);
    this.handleFiles(files);
  }

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);
    this.handleFiles(files);
    input.value = ''; // Reset input
  }

  private handleFiles(files: File[]): void {
    files.forEach(file => {
      // Validate file size
      if (this.maxSize && file.size > this.maxSize * 1024 * 1024) {
        this.uploadedFiles.push({
          file,
          error: `File size exceeds ${this.maxSize}MB`
        });
        return;
      }

      // Create preview for images
      const uploadedFile: UploadedFile = { file };
      
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          uploadedFile.preview = e.target?.result as string;
        };
        reader.readAsDataURL(file);
      }

      this.uploadedFiles.push(uploadedFile);
    });

    this.emitFiles();
  }

  removeFile(index: number): void {
    this.uploadedFiles.splice(index, 1);
    this.emitFiles();
  }

  private emitFiles(): void {
    const files = this.uploadedFiles
      .filter(uf => !uf.error)
      .map(uf => uf.file);
    this.filesChange.emit(files);
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }
}
```

## 5. FEEDBACK & UTILITY COMPONENTS

### 5.1 Tooltip Directive

**tooltip.directive.ts**
```typescript
import { Directive, Input, ElementRef, HostListener, Renderer2, OnDestroy } from '@angular/core';

export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

@Directive({
  selector: '[appTooltip]',
  standalone: true
})
export class TooltipDirective implements OnDestroy {
  @Input('appTooltip') tooltipText = '';
  @Input() tooltipPosition: TooltipPosition = 'top';
  @Input() tooltipDelay = 200;

  private tooltipElement?: HTMLElement;
  private showTimeout?: any;

  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) {}

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.showTimeout = setTimeout(() => {
      this.show();
    }, this.tooltipDelay);
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    if (this.showTimeout) {
      clearTimeout(this.showTimeout);
    }
    this.hide();
  }

  private show(): void {
    if (!this.tooltipText || this.tooltipElement) return;

    // Create tooltip element
    this.tooltipElement = this.renderer.createElement('div');
    const text = this.renderer.createText(this.tooltipText);
    this.renderer.appendChild(this.tooltipElement, text);

    // Add classes
    this.renderer.addClass(this.tooltipElement, 'absolute');
    this.renderer.addClass(this.tooltipElement, 'z-50');
    this.renderer.addClass(this.tooltipElement, 'px-3');
    this.renderer.addClass(this.tooltipElement, 'py-2');
    this.renderer.addClass(this.tooltipElement, 'text-sm');
    this.renderer.addClass(this.tooltipElement, 'text-white');
    this.renderer.addClass(this.tooltipElement, 'bg-gray-900');
    this.renderer.addClass(this.tooltipElement, 'rounded-lg');
    this.renderer.addClass(this.tooltipElement, 'shadow-lg');
    this.renderer.addClass(this.tooltipElement, 'whitespace-nowrap');
    this.renderer.addClass(this.tooltipElement, 'animate-fade-in');

    // Append to body
    this.renderer.appendChild(document.body, this.tooltipElement);

    // Position tooltip
    this.positionTooltip();
  }

  private hide(): void {
    if (this.tooltipElement) {
      this.renderer.removeChild(document.body, this.tooltipElement);
      this.tooltipElement = undefined;
    }
  }

  private positionTooltip(): void {
    if (!this.tooltipElement) return;

    const hostRect = this.el.nativeElement.getBoundingClientRect();
    const tooltipRect = this.tooltipElement.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
    const gap = 8;

    let top = 0;
    let left = 0;

    switch (this.tooltipPosition) {
      case 'top':
        top = hostRect.top + scrollTop - tooltipRect.height - gap;
        left = hostRect.left + scrollLeft + (hostRect.width - tooltipRect.width) / 2;
        break;
      case 'bottom':
        top = hostRect.bottom + scrollTop + gap;
        left = hostRect.left + scrollLeft + (hostRect.width - tooltipRect.width) / 2;
        break;
      case 'left':
        top = hostRect.top + scrollTop + (hostRect.height - tooltipRect.height) / 2;
        left = hostRect.left + scrollLeft - tooltipRect.width - gap;
        break;
      case 'right':
        top = hostRect.top + scrollTop + (hostRect.height - tooltipRect.height) / 2;
        left = hostRect.right + scrollLeft + gap;
        break;
    }

    this.renderer.setStyle(this.tooltipElement, 'top', `${top}px`);
    this.renderer.setStyle(this.tooltipElement, 'left', `${left}px`);
  }

  ngOnDestroy(): void {
    this.hide();
    if (this.showTimeout) {
      clearTimeout(this.showTimeout);
    }
  }
}
```

**Usage:**
```html
<button appTooltip="Click to save" tooltipPosition="top">
  Save
</button>

<span appTooltip="This is a helpful tip" tooltipPosition="right">
  Hover me
</span>
```

### 5.2 Alert/Banner Component

**alert.component.ts**
```typescript
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export type AlertVariant = 'info' | 'success' | 'warning' | 'danger';

@Component({
  selector: 'app-alert',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div [class]="alertClasses" role="alert">
      <div class="flex">
        <!-- Icon -->
        <div class="flex-shrink-0">
          <svg *ngIf="variant === 'info'" class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/>
          </svg>
          <svg *ngIf="variant === 'success'" class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
          </svg>
          <svg *ngIf="variant === 'warning'" class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
          </svg>
          <svg *ngIf="variant === 'danger'" class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
          </svg>
        </div>

        <!-- Content -->
        <div class="ml-3 flex-1">
          <h3 *ngIf="title" [class]="titleClasses">
            {{ title }}
          </h3>
          <div [class]="messageClasses">
            <ng-content></ng-content>
          </div>
          
          <!-- Actions -->
          <div *ngIf="hasActions" class="mt-4">
            <div class="-mx-2 -my-1.5 flex">
              <ng-content select="[actions]"></ng-content>
            </div>
          </div>
        </div>

        <!-- Close Button -->
        <div *ngIf="dismissible" class="ml-auto pl-3">
          <button
            type="button"
            (click)="onDismiss()"
            [class]="closeButtonClasses"
          >
            <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  `
})
export class AlertComponent {
  @Input() variant: AlertVariant = 'info';
  @Input() title = '';
  @Input() dismissible = false;
  @Input() hasActions = false;
  @Input() customClass = '';
  
  @Output() dismissed = new EventEmitter<void>();

  get alertClasses(): string {
    const baseClasses = 'rounded-lg p-4';
    const variantClasses = this.getVariantClasses();
    return `${baseClasses} ${variantClasses} ${this.customClass}`;
  }

  get titleClasses(): string {
    const baseClasses = 'text-sm font-medium';
    const colorClasses = {
      info: 'text-blue-800',
      success: 'text-success-800',
      warning: 'text-warning-800',
      danger: 'text-danger-800'
    };
    return `${baseClasses} ${colorClasses[this.variant]}`;
  }

  get messageClasses(): string {
    const baseClasses = 'text-sm';
    const colorClasses = {
      info: 'text-blue-700',
      success: 'text-success-700',
      warning: 'text-warning-700',
      danger: 'text-danger-700'
    };
    const marginClass = this.title ? 'mt-2' : '';
    return `${baseClasses} ${colorClasses[this.variant]} ${marginClass}`;
  }

  get closeButtonClasses(): string {
    const baseClasses = 'inline-flex rounded-md p-1.5 hover:bg-opacity-20 focus:outline-none focus:ring-2 focus:ring-offset-2';
    const colorClasses = {
      info: 'text-blue-500 hover:bg-blue-100 focus:ring-blue-600',
      success: 'text-success-500 hover:bg-success-100 focus:ring-success-600',
      warning: 'text-warning-500 hover:bg-warning-100 focus:ring-warning-600',
      danger: 'text-danger-500 hover:bg-danger-100 focus:ring-danger-600'
    };
    return `${baseClasses} ${colorClasses[this.variant]}`;
  }

  private getVariantClasses(): string {
    const variants = {
      info: 'bg-blue-50 text-blue-800 border border-blue-200',
      success: 'bg-success-50 text-success-800 border border-success-200',
      warning: 'bg-warning-50 text-warning-800 border border-warning-200',
      danger: 'bg-danger-50 text-danger-800 border border-danger-200'
    };
    return variants[this.variant];
  }

  onDismiss(): void {
    this.dismissed.emit();
  }
}
```

**Usage:**
```html
<!-- Basic alert -->
<app-alert variant="info">
  This is an informational message.
</app-alert>

<!-- Alert with title -->
<app-alert variant="success" title="Success!" [dismissible]="true">
  Your changes have been saved successfully.
</app-alert>

<!-- Alert with actions -->
<app-alert variant="warning" title="Warning" [hasActions]="true">
  <p>Your subscription is expiring soon.</p>
  <div actions class="space-x-3">
    <app-button variant="warning" size="sm">Renew Now</app-button>
    <app-button variant="ghost" size="sm">Learn More</app-button>
  </div>
</app-alert>
```

Pokračuji dál...
