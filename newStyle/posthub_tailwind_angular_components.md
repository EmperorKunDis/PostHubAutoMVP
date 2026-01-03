# PostHub.work - Tailwind CSS + Angular Component Implementation

**Stack:** Angular 17+ + Tailwind CSS 3.x + TypeScript  
**NO UI LIBRARIES** - Pouze custom komponenty  
**Verze:** 1.0.0  
**Datum:** December 2025

---

## 📑 OBSAH

1. [Project Structure](#1-project-structure)
2. [Base Tailwind Configuration](#2-base-tailwind-configuration)
3. [Core Components](#3-core-components)
4. [Navigation Components](#4-navigation-components)
5. [Form Components](#5-form-components)
6. [Data Display Components](#6-data-display-components)
7. [Feedback Components](#7-feedback-components)
8. [AI Pipeline Components](#8-ai-pipeline-components)
9. [Content Components](#9-content-components)
10. [Billing Components](#10-billing-components)
11. [Utility Components](#11-utility-components)
12. [Layout Components](#12-layout-components)

---

## 1. PROJECT STRUCTURE

```
src/
├── app/
│   ├── core/                           # Core module (singleton services)
│   │   ├── guards/
│   │   │   ├── auth.guard.ts
│   │   │   └── role.guard.ts
│   │   ├── interceptors/
│   │   │   ├── auth.interceptor.ts
│   │   │   └── error.interceptor.ts
│   │   ├── services/
│   │   │   ├── auth.service.ts
│   │   │   ├── api.service.ts
│   │   │   ├── notification.service.ts
│   │   │   └── sse.service.ts
│   │   └── core.module.ts
│   │
│   ├── shared/                         # Shared module (reusable components)
│   │   ├── components/
│   │   │   ├── button/
│   │   │   │   ├── button.component.ts
│   │   │   │   ├── button.component.html
│   │   │   │   └── button.component.scss
│   │   │   ├── input/
│   │   │   ├── modal/
│   │   │   ├── card/
│   │   │   ├── table/
│   │   │   ├── badge/
│   │   │   ├── toast/
│   │   │   ├── dropdown/
│   │   │   ├── tabs/
│   │   │   ├── pagination/
│   │   │   ├── loader/
│   │   │   ├── progress-bar/
│   │   │   ├── avatar/
│   │   │   ├── chip/
│   │   │   └── [... další base komponenty]
│   │   ├── directives/
│   │   │   ├── click-outside.directive.ts
│   │   │   ├── tooltip.directive.ts
│   │   │   └── auto-focus.directive.ts
│   │   ├── pipes/
│   │   │   ├── date-format.pipe.ts
│   │   │   ├── truncate.pipe.ts
│   │   │   └── currency.pipe.ts
│   │   └── shared.module.ts
│   │
│   ├── features/                       # Feature modules
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   │   ├── login/
│   │   │   │   ├── register/
│   │   │   │   └── forgot-password/
│   │   │   ├── auth.module.ts
│   │   │   └── auth-routing.module.ts
│   │   │
│   │   ├── dashboard/
│   │   │   ├── components/
│   │   │   │   ├── admin-dashboard/
│   │   │   │   ├── manager-dashboard/
│   │   │   │   ├── marketer-dashboard/
│   │   │   │   └── supervisor-dashboard/
│   │   │   ├── dashboard.module.ts
│   │   │   └── dashboard-routing.module.ts
│   │   │
│   │   ├── organizations/
│   │   │   ├── components/
│   │   │   │   ├── org-list/
│   │   │   │   ├── org-detail/
│   │   │   │   └── org-form/
│   │   │   ├── organizations.module.ts
│   │   │   └── organizations-routing.module.ts
│   │   │
│   │   ├── companies/
│   │   │   ├── components/
│   │   │   │   ├── company-list/
│   │   │   │   ├── company-detail/
│   │   │   │   ├── company-form/
│   │   │   │   └── dna-editor/
│   │   │   ├── companies.module.ts
│   │   │   └── companies-routing.module.ts
│   │   │
│   │   ├── personas/
│   │   │   ├── components/
│   │   │   │   ├── persona-list/
│   │   │   │   ├── persona-generator/
│   │   │   │   ├── persona-selector/
│   │   │   │   └── persona-editor/
│   │   │   ├── personas.module.ts
│   │   │   └── personas-routing.module.ts
│   │   │
│   │   ├── content/
│   │   │   ├── components/
│   │   │   │   ├── topic-planner/
│   │   │   │   ├── blog-editor/
│   │   │   │   ├── social-post-editor/
│   │   │   │   ├── content-calendar/
│   │   │   │   ├── content-library/
│   │   │   │   └── approval-queue/
│   │   │   ├── content.module.ts
│   │   │   └── content-routing.module.ts
│   │   │
│   │   ├── billing/
│   │   │   ├── components/
│   │   │   │   ├── subscription-overview/
│   │   │   │   ├── plan-selector/
│   │   │   │   ├── invoice-list/
│   │   │   │   └── payment-method/
│   │   │   ├── billing.module.ts
│   │   │   └── billing-routing.module.ts
│   │   │
│   │   ├── affiliate/
│   │   │   ├── components/
│   │   │   │   ├── affiliate-dashboard/
│   │   │   │   ├── referral-links/
│   │   │   │   └── payout-management/
│   │   │   ├── affiliate.module.ts
│   │   │   └── affiliate-routing.module.ts
│   │   │
│   │   ├── users/
│   │   │   ├── components/
│   │   │   │   ├── user-list/
│   │   │   │   ├── user-detail/
│   │   │   │   └── user-form/
│   │   │   ├── users.module.ts
│   │   │   └── users-routing.module.ts
│   │   │
│   │   ├── settings/
│   │   │   ├── components/
│   │   │   │   ├── profile-settings/
│   │   │   │   ├── organization-settings/
│   │   │   │   └── notification-settings/
│   │   │   ├── settings.module.ts
│   │   │   └── settings-routing.module.ts
│   │   │
│   │   └── analytics/
│   │       ├── components/
│   │       │   ├── analytics-dashboard/
│   │       │   ├── charts/
│   │       │   └── reports/
│   │       ├── analytics.module.ts
│   │       └── analytics-routing.module.ts
│   │
│   ├── layouts/                        # Layout components
│   │   ├── main-layout/
│   │   │   ├── main-layout.component.ts
│   │   │   ├── main-layout.component.html
│   │   │   └── main-layout.component.scss
│   │   ├── auth-layout/
│   │   └── empty-layout/
│   │
│   ├── models/                         # TypeScript interfaces
│   │   ├── user.model.ts
│   │   ├── organization.model.ts
│   │   ├── company.model.ts
│   │   ├── persona.model.ts
│   │   ├── content.model.ts
│   │   ├── billing.model.ts
│   │   └── api-response.model.ts
│   │
│   ├── app.component.ts
│   ├── app.component.html
│   ├── app.routes.ts                  # Angular 17+ standalone routing
│   └── app.config.ts
│
├── assets/
│   ├── icons/
│   ├── images/
│   └── fonts/
│
├── styles/
│   ├── tailwind.css                   # Tailwind imports
│   ├── _variables.scss                # CSS variables
│   └── _utilities.scss                # Custom utilities
│
└── environments/
    ├── environment.ts
    └── environment.prod.ts
```

---

## 2. BASE TAILWIND CONFIGURATION

### tailwind.config.js

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand colors
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',  // Main primary
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        secondary: {
          50: '#faf5ff',
          100: '#f3e8ff',
          200: '#e9d5ff',
          300: '#d8b4fe',
          400: '#c084fc',
          500: '#a855f7',
          600: '#9333ea',  // Main secondary
          700: '#7e22ce',
          800: '#6b21a8',
          900: '#581c87',
        },
        success: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',  // Main success
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
        warning: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',  // Main warning
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        },
        danger: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444',  // Main danger
          600: '#dc2626',
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
        },
        gray: {
          50: '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
          300: '#d1d5db',
          400: '#9ca3af',
          500: '#6b7280',
          600: '#4b5563',
          700: '#374151',
          800: '#1f2937',
          900: '#111827',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
      },
      spacing: {
        '128': '32rem',
        '144': '36rem',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
        'hover': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-in',
        'slide-in': 'slideIn 0.3s ease-out',
        'bounce-soft': 'bounceSoft 0.5s ease-in-out',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        bounceSoft: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}
```

### styles/tailwind.css

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  /* Custom base styles */
  body {
    @apply bg-gray-50 text-gray-900 antialiased;
  }
  
  h1 {
    @apply text-3xl font-bold tracking-tight;
  }
  
  h2 {
    @apply text-2xl font-semibold tracking-tight;
  }
  
  h3 {
    @apply text-xl font-semibold;
  }
  
  h4 {
    @apply text-lg font-semibold;
  }
}

@layer components {
  /* Custom component classes */
  .btn-base {
    @apply inline-flex items-center justify-center px-4 py-2 border font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed;
  }
  
  .input-base {
    @apply block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed;
  }
  
  .card-base {
    @apply bg-white rounded-xl shadow-soft border border-gray-100;
  }
  
  .badge-base {
    @apply inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium;
  }
}

@layer utilities {
  /* Custom utility classes */
  .scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
  
  .scrollbar-hide::-webkit-scrollbar {
    display: none;
  }
  
  .glass-effect {
    @apply bg-white/80 backdrop-blur-lg;
  }
}
```

---

## 3. CORE COMPONENTS

### 3.1 Button Component

**button.component.ts**
```typescript
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ButtonVariant = 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'ghost' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button
      [type]="type"
      [disabled]="disabled || loading"
      [class]="buttonClasses"
      (click)="handleClick($event)"
    >
      <!-- Loading Spinner -->
      <svg 
        *ngIf="loading" 
        class="animate-spin -ml-1 mr-2 h-4 w-4"
        xmlns="http://www.w3.org/2000/svg" 
        fill="none" 
        viewBox="0 0 24 24"
      >
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      
      <!-- Icon Left -->
      <ng-content select="[iconLeft]"></ng-content>
      
      <!-- Content -->
      <ng-content></ng-content>
      
      <!-- Icon Right -->
      <ng-content select="[iconRight]"></ng-content>
    </button>
  `
})
export class ButtonComponent {
  @Input() variant: ButtonVariant = 'primary';
  @Input() size: ButtonSize = 'md';
  @Input() type: 'button' | 'submit' | 'reset' = 'button';
  @Input() disabled = false;
  @Input() loading = false;
  @Input() fullWidth = false;
  @Input() customClass = '';
  
  @Output() clicked = new EventEmitter<MouseEvent>();

  get buttonClasses(): string {
    const baseClasses = 'btn-base inline-flex items-center justify-center font-medium transition-all duration-200';
    const sizeClasses = this.getSizeClasses();
    const variantClasses = this.getVariantClasses();
    const widthClass = this.fullWidth ? 'w-full' : '';
    
    return `${baseClasses} ${sizeClasses} ${variantClasses} ${widthClass} ${this.customClass}`;
  }

  private getSizeClasses(): string {
    const sizes = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-5 py-2.5 text-lg',
      xl: 'px-6 py-3 text-xl'
    };
    return sizes[this.size];
  }

  private getVariantClasses(): string {
    const variants = {
      primary: 'bg-primary-600 text-white border-transparent hover:bg-primary-700 focus:ring-primary-500 active:bg-primary-800',
      secondary: 'bg-secondary-600 text-white border-transparent hover:bg-secondary-700 focus:ring-secondary-500 active:bg-secondary-800',
      success: 'bg-success-600 text-white border-transparent hover:bg-success-700 focus:ring-success-500 active:bg-success-800',
      danger: 'bg-danger-600 text-white border-transparent hover:bg-danger-700 focus:ring-danger-500 active:bg-danger-800',
      warning: 'bg-warning-600 text-white border-transparent hover:bg-warning-700 focus:ring-warning-500 active:bg-warning-800',
      ghost: 'bg-transparent text-gray-700 border-transparent hover:bg-gray-100 focus:ring-gray-500',
      outline: 'bg-transparent text-primary-600 border-primary-600 hover:bg-primary-50 focus:ring-primary-500'
    };
    return variants[this.variant];
  }

  handleClick(event: MouseEvent): void {
    if (!this.disabled && !this.loading) {
      this.clicked.emit(event);
    }
  }
}
```

**Usage:**
```html
<!-- Primary button -->
<app-button variant="primary" (clicked)="onSave()">
  Save Changes
</app-button>

<!-- Button with loading -->
<app-button variant="primary" [loading]="isLoading" (clicked)="onSubmit()">
  Submit
</app-button>

<!-- Button with icon -->
<app-button variant="secondary">
  <svg iconLeft class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
  </svg>
  Add New
</app-button>

<!-- Danger outline button -->
<app-button variant="danger" size="sm" (clicked)="onDelete()">
  Delete
</app-button>
```

### 3.2 Input Component

**input.component.ts**
```typescript
import { Component, Input, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';

@Component({
  selector: 'app-input',
  standalone: true,
  imports: [CommonModule, FormsModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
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

      <!-- Input Container -->
      <div class="relative">
        <!-- Icon Left -->
        <div *ngIf="iconLeft" class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <ng-content select="[iconLeft]"></ng-content>
        </div>

        <!-- Input Field -->
        <input
          [id]="id"
          [type]="type"
          [placeholder]="placeholder"
          [disabled]="disabled"
          [readonly]="readonly"
          [(ngModel)]="value"
          (blur)="onTouched()"
          (input)="onChange($any($event.target).value)"
          [class]="inputClasses"
        />

        <!-- Icon Right / Clear Button -->
        <div class="absolute inset-y-0 right-0 pr-3 flex items-center">
          <!-- Clear Button -->
          <button
            *ngIf="clearable && value"
            type="button"
            (click)="clear()"
            class="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
          
          <!-- Icon Right -->
          <ng-content select="[iconRight]"></ng-content>
        </div>
      </div>

      <!-- Helper Text -->
      <p *ngIf="helperText && !error" class="mt-1 text-sm text-gray-500">
        {{ helperText }}
      </p>

      <!-- Error Message -->
      <p *ngIf="error" class="mt-1 text-sm text-danger-600 flex items-center">
        <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
        </svg>
        {{ error }}
      </p>

      <!-- Character Counter -->
      <div *ngIf="maxLength" class="mt-1 flex justify-end">
        <span class="text-xs" [class.text-danger-600]="value?.length > maxLength" [class.text-gray-500]="!value || value.length <= maxLength">
          {{ value?.length || 0 }} / {{ maxLength }}
        </span>
      </div>
    </div>
  `
})
export class InputComponent implements ControlValueAccessor {
  @Input() id = `input-${Math.random().toString(36).substring(2, 9)}`;
  @Input() type: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' = 'text';
  @Input() label = '';
  @Input() placeholder = '';
  @Input() helperText = '';
  @Input() error = '';
  @Input() required = false;
  @Input() disabled = false;
  @Input() readonly = false;
  @Input() clearable = false;
  @Input() iconLeft = false;
  @Input() maxLength?: number;
  @Input() customClass = '';

  value: any = '';
  onChange: any = () => {};
  onTouched: any = () => {};

  get inputClasses(): string {
    const baseClasses = 'input-base block w-full';
    const iconLeftPadding = this.iconLeft ? 'pl-10' : '';
    const iconRightPadding = this.clearable || this.type === 'password' ? 'pr-10' : '';
    const errorClasses = this.error ? 'border-danger-300 focus:ring-danger-500 focus:border-danger-500' : '';
    
    return `${baseClasses} ${iconLeftPadding} ${iconRightPadding} ${errorClasses} ${this.customClass}`;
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

  clear(): void {
    this.value = '';
    this.onChange('');
  }
}
```

**Usage:**
```html
<!-- Basic input -->
<app-input
  label="Email"
  type="email"
  placeholder="Enter your email"
  [(ngModel)]="email"
  [required]="true"
></app-input>

<!-- Input with icon -->
<app-input
  label="Search"
  placeholder="Search..."
  [iconLeft]="true"
  [clearable]="true"
  [(ngModel)]="searchQuery"
>
  <svg iconLeft class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
  </svg>
</app-input>

<!-- Input with error -->
<app-input
  label="Password"
  type="password"
  [(ngModel)]="password"
  [error]="passwordError"
  helperText="Must be at least 8 characters"
></app-input>

<!-- Input with character counter -->
<app-input
  label="Bio"
  placeholder="Tell us about yourself"
  [maxLength]="200"
  [(ngModel)]="bio"
></app-input>
```

### 3.3 Card Component

**card.component.ts**
```typescript
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div [class]="cardClasses">
      <!-- Header -->
      <div *ngIf="hasHeader" class="px-6 py-4 border-b border-gray-200">
        <div class="flex items-center justify-between">
          <div>
            <h3 *ngIf="title" class="text-lg font-semibold text-gray-900">{{ title }}</h3>
            <p *ngIf="subtitle" class="mt-1 text-sm text-gray-500">{{ subtitle }}</p>
          </div>
          <div *ngIf="hasHeaderActions">
            <ng-content select="[headerActions]"></ng-content>
          </div>
        </div>
      </div>

      <!-- Body -->
      <div [class]="bodyClasses">
        <ng-content></ng-content>
      </div>

      <!-- Footer -->
      <div *ngIf="hasFooter" class="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-xl">
        <ng-content select="[footer]"></ng-content>
      </div>
    </div>
  `
})
export class CardComponent {
  @Input() title = '';
  @Input() subtitle = '';
  @Input() padding = true;
  @Input() hoverable = false;
  @Input() customClass = '';
  @Input() hasHeader = false;
  @Input() hasHeaderActions = false;
  @Input() hasFooter = false;

  get cardClasses(): string {
    const baseClasses = 'card-base bg-white rounded-xl shadow-soft border border-gray-100 overflow-hidden';
    const hoverClasses = this.hoverable ? 'hover:shadow-hover transition-shadow duration-200 cursor-pointer' : '';
    
    return `${baseClasses} ${hoverClasses} ${this.customClass}`;
  }

  get bodyClasses(): string {
    return this.padding ? 'p-6' : '';
  }
}
```

**Usage:**
```html
<!-- Simple card -->
<app-card [padding]="true">
  <p>Card content goes here</p>
</app-card>

<!-- Card with header -->
<app-card
  [hasHeader]="true"
  [hasHeaderActions]="true"
  title="User Profile"
  subtitle="Manage your account settings"
>
  <div headerActions>
    <app-button size="sm" variant="ghost">Edit</app-button>
  </div>
  
  <div class="space-y-4">
    <p>Content goes here</p>
  </div>
</app-card>

<!-- Card with footer -->
<app-card [hasHeader]="true" [hasFooter]="true" title="Confirm Action">
  <p>Are you sure you want to proceed?</p>
  
  <div footer class="flex justify-end space-x-3">
    <app-button variant="ghost">Cancel</app-button>
    <app-button variant="primary">Confirm</app-button>
  </div>
</app-card>

<!-- Hoverable card -->
<app-card [hoverable]="true" (click)="onCardClick()">
  <h4 class="font-semibold">Clickable Card</h4>
  <p class="mt-2 text-gray-600">Click me!</p>
</app-card>
```

### 3.4 Modal Component

**modal.component.ts**
```typescript
import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      *ngIf="isOpen"
      class="fixed inset-0 z-50 overflow-y-auto"
      (click)="onBackdropClick($event)"
    >
      <!-- Backdrop -->
      <div class="fixed inset-0 bg-gray-900 bg-opacity-50 transition-opacity animate-fade-in"></div>

      <!-- Modal Container -->
      <div class="flex min-h-screen items-center justify-center p-4">
        <!-- Modal Panel -->
        <div
          [class]="modalClasses"
          (click)="$event.stopPropagation()"
        >
          <!-- Close Button -->
          <button
            *ngIf="showClose"
            type="button"
            (click)="close()"
            class="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors z-10"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>

          <!-- Header -->
          <div *ngIf="title || hasCustomHeader" class="px-6 py-4 border-b border-gray-200">
            <h3 *ngIf="title" class="text-xl font-semibold text-gray-900">{{ title }}</h3>
            <ng-content select="[header]"></ng-content>
          </div>

          <!-- Body -->
          <div [class]="bodyClasses">
            <ng-content></ng-content>
          </div>

          <!-- Footer -->
          <div *ngIf="hasFooter" class="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <ng-content select="[footer]"></ng-content>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ModalComponent implements OnInit, OnDestroy {
  @Input() isOpen = false;
  @Input() title = '';
  @Input() size: ModalSize = 'md';
  @Input() showClose = true;
  @Input() closeOnBackdrop = true;
  @Input() hasCustomHeader = false;
  @Input() hasFooter = false;
  @Input() customClass = '';
  
  @Output() closed = new EventEmitter<void>();

  ngOnInit(): void {
    if (this.isOpen) {
      document.body.classList.add('overflow-hidden');
    }
  }

  ngOnDestroy(): void {
    document.body.classList.remove('overflow-hidden');
  }

  get modalClasses(): string {
    const baseClasses = 'relative bg-white rounded-xl shadow-2xl transform transition-all animate-slide-in';
    const sizeClasses = this.getSizeClasses();
    
    return `${baseClasses} ${sizeClasses} ${this.customClass}`;
  }

  get bodyClasses(): string {
    return 'px-6 py-4 max-h-[calc(100vh-200px)] overflow-y-auto';
  }

  private getSizeClasses(): string {
    const sizes = {
      sm: 'max-w-sm w-full',
      md: 'max-w-md w-full',
      lg: 'max-w-lg w-full',
      xl: 'max-w-xl w-full',
      '2xl': 'max-w-2xl w-full',
      full: 'max-w-full w-full mx-4'
    };
    return sizes[this.size];
  }

  onBackdropClick(event: MouseEvent): void {
    if (this.closeOnBackdrop && event.target === event.currentTarget) {
      this.close();
    }
  }

  close(): void {
    this.isOpen = false;
    document.body.classList.remove('overflow-hidden');
    this.closed.emit();
  }
}
```

**Usage:**
```html
<!-- Basic modal -->
<app-modal
  [isOpen]="showModal"
  title="Confirm Delete"
  size="md"
  [hasFooter]="true"
  (closed)="showModal = false"
>
  <p>Are you sure you want to delete this item? This action cannot be undone.</p>
  
  <div footer class="flex justify-end space-x-3">
    <app-button variant="ghost" (clicked)="showModal = false">Cancel</app-button>
    <app-button variant="danger" (clicked)="confirmDelete()">Delete</app-button>
  </div>
</app-modal>

<!-- Modal with custom header -->
<app-modal
  [isOpen]="showFormModal"
  [hasCustomHeader]="true"
  [hasFooter]="true"
  size="lg"
>
  <div header class="flex items-center justify-between">
    <div>
      <h3 class="text-xl font-semibold">Create New Company</h3>
      <p class="mt-1 text-sm text-gray-500">Fill in the details below</p>
    </div>
    <span class="badge-base bg-primary-100 text-primary-800">Step 1/3</span>
  </div>
  
  <form class="space-y-4">
    <app-input label="Company Name" [(ngModel)]="companyName" name="name"></app-input>
    <app-input label="Website" type="url" [(ngModel)]="website" name="website"></app-input>
  </form>
  
  <div footer class="flex justify-between">
    <app-button variant="ghost" (clicked)="showFormModal = false">Cancel</app-button>
    <app-button variant="primary" (clicked)="submitForm()">Next</app-button>
  </div>
</app-modal>
```

### 3.5 Badge Component

**badge.component.ts**
```typescript
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type BadgeVariant = 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'gray';
export type BadgeSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span [class]="badgeClasses">
      <span *ngIf="dot" [class]="dotClasses"></span>
      <ng-content></ng-content>
      <button
        *ngIf="removable"
        type="button"
        (click)="onRemove($event)"
        class="ml-1 inline-flex items-center hover:opacity-75 transition-opacity"
      >
        <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/>
        </svg>
      </button>
    </span>
  `
})
export class BadgeComponent {
  @Input() variant: BadgeVariant = 'gray';
  @Input() size: BadgeSize = 'md';
  @Input() dot = false;
  @Input() removable = false;
  @Input() pill = true;
  @Input() customClass = '';

  get badgeClasses(): string {
    const baseClasses = 'badge-base inline-flex items-center font-medium';
    const sizeClasses = this.getSizeClasses();
    const variantClasses = this.getVariantClasses();
    const shapeClasses = this.pill ? 'rounded-full' : 'rounded-md';
    
    return `${baseClasses} ${sizeClasses} ${variantClasses} ${shapeClasses} ${this.customClass}`;
  }

  get dotClasses(): string {
    return `mr-1.5 h-2 w-2 rounded-full ${this.getDotColor()}`;
  }

  private getSizeClasses(): string {
    const sizes = {
      sm: 'px-2 py-0.5 text-xs',
      md: 'px-2.5 py-0.5 text-sm',
      lg: 'px-3 py-1 text-base'
    };
    return sizes[this.size];
  }

  private getVariantClasses(): string {
    const variants = {
      primary: 'bg-primary-100 text-primary-800',
      secondary: 'bg-secondary-100 text-secondary-800',
      success: 'bg-success-100 text-success-800',
      danger: 'bg-danger-100 text-danger-800',
      warning: 'bg-warning-100 text-warning-800',
      info: 'bg-blue-100 text-blue-800',
      gray: 'bg-gray-100 text-gray-800'
    };
    return variants[this.variant];
  }

  private getDotColor(): string {
    const colors = {
      primary: 'bg-primary-600',
      secondary: 'bg-secondary-600',
      success: 'bg-success-600',
      danger: 'bg-danger-600',
      warning: 'bg-warning-600',
      info: 'bg-blue-600',
      gray: 'bg-gray-600'
    };
    return colors[this.variant];
  }

  onRemove(event: Event): void {
    event.stopPropagation();
    // Emit remove event if needed
  }
}
```

**Usage:**
```html
<!-- Basic badges -->
<app-badge variant="primary">Primary</app-badge>
<app-badge variant="success">Active</app-badge>
<app-badge variant="danger">Failed</app-badge>

<!-- Badge with dot -->
<app-badge variant="success" [dot]="true">Online</app-badge>

<!-- Removable badge (tag) -->
<app-badge variant="gray" [removable]="true">TypeScript</app-badge>

<!-- Different sizes -->
<app-badge variant="primary" size="sm">Small</app-badge>
<app-badge variant="primary" size="md">Medium</app-badge>
<app-badge variant="primary" size="lg">Large</app-badge>

<!-- Non-pill shape -->
<app-badge variant="info" [pill]="false">Squared</app-badge>
```

### 3.6 Dropdown Component

**dropdown.component.ts**
```typescript
import { Component, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface DropdownItem {
  label: string;
  value: any;
  icon?: string;
  disabled?: boolean;
  divider?: boolean;
}

@Component({
  selector: 'app-dropdown',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative inline-block text-left">
      <!-- Trigger Button -->
      <button
        type="button"
        (click)="toggle()"
        [class]="triggerClasses"
      >
        <span>{{ selectedLabel || placeholder }}</span>
        <svg class="ml-2 h-5 w-5 transition-transform" [class.rotate-180]="isOpen" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
        </svg>
      </button>

      <!-- Dropdown Menu -->
      <div
        *ngIf="isOpen"
        [class]="menuClasses"
      >
        <div class="py-1">
          <ng-container *ngFor="let item of items">
            <!-- Divider -->
            <div *ngIf="item.divider" class="border-t border-gray-200 my-1"></div>
            
            <!-- Menu Item -->
            <button
              *ngIf="!item.divider"
              type="button"
              (click)="selectItem(item)"
              [disabled]="item.disabled"
              [class]="getItemClasses(item)"
            >
              <svg *ngIf="item.icon" class="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="item.icon"/>
              </svg>
              <span>{{ item.label }}</span>
              <svg *ngIf="isSelected(item)" class="ml-auto h-5 w-5 text-primary-600" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
              </svg>
            </button>
          </ng-container>
        </div>
      </div>
    </div>
  `
})
export class DropdownComponent {
  @Input() items: DropdownItem[] = [];
  @Input() placeholder = 'Select option';
  @Input() position: 'left' | 'right' = 'left';
  @Input() disabled = false;
  @Input() selected?: any;
  
  @Output() selectionChange = new EventEmitter<DropdownItem>();

  isOpen = false;

  get selectedLabel(): string {
    const item = this.items.find(i => i.value === this.selected);
    return item?.label || '';
  }

  get triggerClasses(): string {
    const baseClasses = 'inline-flex justify-between items-center w-full px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors';
    const disabledClasses = this.disabled ? 'opacity-50 cursor-not-allowed' : '';
    return `${baseClasses} ${disabledClasses}`;
  }

  get menuClasses(): string {
    const baseClasses = 'absolute z-50 mt-2 w-56 rounded-lg bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none animate-fade-in';
    const positionClasses = this.position === 'right' ? 'right-0' : 'left-0';
    return `${baseClasses} ${positionClasses}`;
  }

  getItemClasses(item: DropdownItem): string {
    const baseClasses = 'flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors';
    const disabledClasses = item.disabled ? 'opacity-50 cursor-not-allowed' : '';
    const selectedClasses = this.isSelected(item) ? 'bg-primary-50 text-primary-700' : '';
    return `${baseClasses} ${disabledClasses} ${selectedClasses}`;
  }

  toggle(): void {
    if (!this.disabled) {
      this.isOpen = !this.isOpen;
    }
  }

  selectItem(item: DropdownItem): void {
    if (!item.disabled) {
      this.selected = item.value;
      this.selectionChange.emit(item);
      this.isOpen = false;
    }
  }

  isSelected(item: DropdownItem): boolean {
    return this.selected === item.value;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    if (!target.closest('app-dropdown')) {
      this.isOpen = false;
    }
  }
}
```

**Usage:**
```typescript
// Component
export class MyComponent {
  statusOptions: DropdownItem[] = [
    { label: 'Active', value: 'active', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
    { label: 'Pending', value: 'pending', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
    { divider: true },
    { label: 'Inactive', value: 'inactive', disabled: true }
  ];
  
  selectedStatus = 'active';
  
  onStatusChange(item: DropdownItem): void {
    console.log('Selected:', item);
  }
}
```

```html
<app-dropdown
  [items]="statusOptions"
  [selected]="selectedStatus"
  placeholder="Select status"
  position="left"
  (selectionChange)="onStatusChange($event)"
></app-dropdown>
```

### 3.7 Table Component

**table.component.ts**
```typescript
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

export interface TableAction {
  label: string;
  icon?: string;
  variant?: 'primary' | 'danger' | 'ghost';
  onClick: (row: any) => void;
}

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="overflow-x-auto rounded-lg border border-gray-200">
      <table class="min-w-full divide-y divide-gray-200">
        <!-- Header -->
        <thead class="bg-gray-50">
          <tr>
            <!-- Checkbox Column -->
            <th *ngIf="selectable" class="px-6 py-3 w-12">
              <input
                type="checkbox"
                [checked]="allSelected"
                (change)="toggleSelectAll()"
                class="h-4 w-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
            </th>

            <!-- Data Columns -->
            <th
              *ngFor="let column of columns"
              [class]="getHeaderClasses(column)"
              [style.width]="column.width"
            >
              <div class="flex items-center space-x-1">
                <span>{{ column.label }}</span>
                <button
                  *ngIf="column.sortable"
                  type="button"
                  (click)="sort(column.key)"
                  class="ml-2 hover:text-gray-700"
                >
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" *ngIf="sortKey !== column.key"/>
                    <path fill-rule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clip-rule="evenodd" *ngIf="sortKey === column.key && sortDirection === 'asc'"/>
                    <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" *ngIf="sortKey === column.key && sortDirection === 'desc'"/>
                  </svg>
                </button>
              </div>
            </th>

            <!-- Actions Column -->
            <th *ngIf="actions && actions.length > 0" class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>

        <!-- Body -->
        <tbody class="bg-white divide-y divide-gray-200">
          <!-- Empty State -->
          <tr *ngIf="data.length === 0">
            <td [attr.colspan]="columnCount" class="px-6 py-12 text-center">
              <div class="flex flex-col items-center justify-center text-gray-400">
                <svg class="w-12 h-12 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"/>
                </svg>
                <p class="text-sm font-medium">{{ emptyMessage }}</p>
              </div>
            </td>
          </tr>

          <!-- Data Rows -->
          <tr
            *ngFor="let row of data; let i = index"
            [class]="getRowClasses(row)"
            (click)="onRowClick(row)"
          >
            <!-- Checkbox -->
            <td *ngIf="selectable" class="px-6 py-4 w-12">
              <input
                type="checkbox"
                [checked]="isSelected(row)"
                (change)="toggleSelect(row)"
                (click)="$event.stopPropagation()"
                class="h-4 w-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
            </td>

            <!-- Data Cells -->
            <td
              *ngFor="let column of columns"
              [class]="getCellClasses(column)"
            >
              <ng-container *ngIf="!cellTemplates[column.key]">
                {{ getValue(row, column.key) }}
              </ng-container>
              <ng-container *ngIf="cellTemplates[column.key]">
                <ng-container *ngTemplateOutlet="cellTemplates[column.key]; context: { $implicit: row }"></ng-container>
              </ng-container>
            </td>

            <!-- Actions -->
            <td *ngIf="actions && actions.length > 0" class="px-6 py-4 text-right text-sm font-medium space-x-2">
              <button
                *ngFor="let action of actions"
                type="button"
                (click)="action.onClick(row); $event.stopPropagation()"
                [class]="getActionClasses(action)"
              >
                {{ action.label }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination (if needed) -->
    <div *ngIf="showPagination" class="mt-4">
      <app-pagination
        [currentPage]="currentPage"
        [totalPages]="totalPages"
        [pageSize]="pageSize"
        (pageChange)="onPageChange($event)"
      ></app-pagination>
    </div>
  `
})
export class TableComponent {
  @Input() columns: TableColumn[] = [];
  @Input() data: any[] = [];
  @Input() actions?: TableAction[];
  @Input() selectable = false;
  @Input() hoverable = true;
  @Input() striped = false;
  @Input() emptyMessage = 'No data available';
  @Input() showPagination = false;
  @Input() currentPage = 1;
  @Input() totalPages = 1;
  @Input() pageSize = 10;
  @Input() cellTemplates: { [key: string]: any } = {};
  
  @Output() rowClick = new EventEmitter<any>();
  @Output() selectionChange = new EventEmitter<any[]>();
  @Output() sortChange = new EventEmitter<{ key: string; direction: 'asc' | 'desc' }>();
  @Output() pageChange = new EventEmitter<number>();

  selectedRows: any[] = [];
  sortKey = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  get allSelected(): boolean {
    return this.data.length > 0 && this.selectedRows.length === this.data.length;
  }

  get columnCount(): number {
    let count = this.columns.length;
    if (this.selectable) count++;
    if (this.actions && this.actions.length > 0) count++;
    return count;
  }

  getHeaderClasses(column: TableColumn): string {
    const baseClasses = 'px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider';
    const alignClasses = {
      left: 'text-left',
      center: 'text-center',
      right: 'text-right'
    };
    return `${baseClasses} ${alignClasses[column.align || 'left']}`;
  }

  getCellClasses(column: TableColumn): string {
    const baseClasses = 'px-6 py-4 whitespace-nowrap text-sm';
    const alignClasses = {
      left: 'text-left',
      center: 'text-center',
      right: 'text-right'
    };
    return `${baseClasses} ${alignClasses[column.align || 'left']}`;
  }

  getRowClasses(row: any): string {
    const baseClasses = 'transition-colors';
    const hoverClasses = this.hoverable ? 'hover:bg-gray-50 cursor-pointer' : '';
    const selectedClasses = this.isSelected(row) ? 'bg-primary-50' : '';
    return `${baseClasses} ${hoverClasses} ${selectedClasses}`;
  }

  getActionClasses(action: TableAction): string {
    const variants = {
      primary: 'text-primary-600 hover:text-primary-900',
      danger: 'text-danger-600 hover:text-danger-900',
      ghost: 'text-gray-600 hover:text-gray-900'
    };
    return variants[action.variant || 'primary'];
  }

  getValue(row: any, key: string): any {
    return key.split('.').reduce((obj, k) => obj?.[k], row);
  }

  isSelected(row: any): boolean {
    return this.selectedRows.includes(row);
  }

  toggleSelect(row: any): void {
    const index = this.selectedRows.indexOf(row);
    if (index > -1) {
      this.selectedRows.splice(index, 1);
    } else {
      this.selectedRows.push(row);
    }
    this.selectionChange.emit(this.selectedRows);
  }

  toggleSelectAll(): void {
    if (this.allSelected) {
      this.selectedRows = [];
    } else {
      this.selectedRows = [...this.data];
    }
    this.selectionChange.emit(this.selectedRows);
  }

  sort(key: string): void {
    if (this.sortKey === key) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortKey = key;
      this.sortDirection = 'asc';
    }
    this.sortChange.emit({ key, direction: this.sortDirection });
  }

  onRowClick(row: any): void {
    this.rowClick.emit(row);
  }

  onPageChange(page: number): void {
    this.pageChange.emit(page);
  }
}
```

**Usage:**
```typescript
// Component
export class UserListComponent {
  columns: TableColumn[] = [
    { key: 'name', label: 'Name', sortable: true, width: '30%' },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'role', label: 'Role', align: 'center' },
    { key: 'status', label: 'Status', align: 'center' },
    { key: 'createdAt', label: 'Created', sortable: true }
  ];

  users = [
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active', createdAt: '2024-01-15' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User', status: 'Active', createdAt: '2024-02-20' }
  ];

  actions: TableAction[] = [
    { label: 'Edit', variant: 'primary', onClick: (row) => this.editUser(row) },
    { label: 'Delete', variant: 'danger', onClick: (row) => this.deleteUser(row) }
  ];

  editUser(user: any): void {
    console.log('Edit', user);
  }

  deleteUser(user: any): void {
    console.log('Delete', user);
  }

  onSort(event: { key: string; direction: 'asc' | 'desc' }): void {
    console.log('Sort by:', event);
  }
}
```

```html
<app-table
  [columns]="columns"
  [data]="users"
  [actions]="actions"
  [selectable]="true"
  [hoverable]="true"
  (sortChange)="onSort($event)"
  (rowClick)="onRowClick($event)"
></app-table>
```

### 3.8 Pagination Component

**pagination.component.ts**
```typescript
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav class="flex items-center justify-between border-t border-gray-200 px-4 sm:px-0">
      <!-- Mobile View -->
      <div class="flex w-0 flex-1 sm:hidden">
        <button
          (click)="goToPage(currentPage - 1)"
          [disabled]="currentPage === 1"
          class="inline-flex items-center border-t-2 border-transparent pr-1 pt-4 text-sm font-medium text-gray-500 hover:border-gray-300 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg class="mr-3 h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M7.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l2.293 2.293a1 1 0 010 1.414z" clip-rule="evenodd"/>
          </svg>
          Previous
        </button>
      </div>

      <!-- Desktop View -->
      <div class="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
        <div>
          <p class="text-sm text-gray-700">
            Showing
            <span class="font-medium">{{ startItem }}</span>
            to
            <span class="font-medium">{{ endItem }}</span>
            of
            <span class="font-medium">{{ totalItems }}</span>
            results
          </p>
        </div>
        <div>
          <nav class="inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
            <!-- Previous Button -->
            <button
              (click)="goToPage(currentPage - 1)"
              [disabled]="currentPage === 1"
              class="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clip-rule="evenodd"/>
              </svg>
            </button>

            <!-- Page Numbers -->
            <button
              *ngFor="let page of visiblePages"
              (click)="goToPage(page)"
              [class]="getPageClasses(page)"
            >
              {{ page }}
            </button>

            <!-- Next Button -->
            <button
              (click)="goToPage(currentPage + 1)"
              [disabled]="currentPage === totalPages"
              class="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clip-rule="evenodd"/>
              </svg>
            </button>
          </nav>
        </div>
      </div>

      <!-- Mobile Next -->
      <div class="flex w-0 flex-1 justify-end sm:hidden">
        <button
          (click)="goToPage(currentPage + 1)"
          [disabled]="currentPage === totalPages"
          class="inline-flex items-center border-t-2 border-transparent pl-1 pt-4 text-sm font-medium text-gray-500 hover:border-gray-300 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
          <svg class="ml-3 h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clip-rule="evenodd"/>
          </svg>
        </button>
      </div>
    </nav>
  `
})
export class PaginationComponent {
  @Input() currentPage = 1;
  @Input() totalPages = 1;
  @Input() pageSize = 10;
  @Input() totalItems = 0;
  @Input() maxVisiblePages = 7;
  
  @Output() pageChange = new EventEmitter<number>();

  get startItem(): number {
    return (this.currentPage - 1) * this.pageSize + 1;
  }

  get endItem(): number {
    const end = this.currentPage * this.pageSize;
    return end > this.totalItems ? this.totalItems : end;
  }

  get visiblePages(): number[] {
    const pages: number[] = [];
    const half = Math.floor(this.maxVisiblePages / 2);
    let start = Math.max(1, this.currentPage - half);
    let end = Math.min(this.totalPages, start + this.maxVisiblePages - 1);
    
    if (end - start + 1 < this.maxVisiblePages) {
      start = Math.max(1, end - this.maxVisiblePages + 1);
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  getPageClasses(page: number): string {
    const baseClasses = 'relative inline-flex items-center px-4 py-2 text-sm font-medium ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20';
    const activeClasses = page === this.currentPage
      ? 'z-10 bg-primary-600 text-white ring-primary-600 hover:bg-primary-700'
      : 'text-gray-900';
    return `${baseClasses} ${activeClasses}`;
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.pageChange.emit(page);
    }
  }
}
```

### 3.9 Toast Notification Component

**toast.service.ts**
```typescript
import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  message: string;
  duration?: number;
  action?: { label: string; onClick: () => void };
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private toastSubject = new Subject<Toast>();
  toast$ = this.toastSubject.asObservable();

  show(toast: Omit<Toast, 'id'>): void {
    const id = Math.random().toString(36).substring(2, 9);
    this.toastSubject.next({ ...toast, id });
  }

  success(message: string, title?: string, duration = 3000): void {
    this.show({ type: 'success', message, title, duration });
  }

  error(message: string, title?: string, duration = 5000): void {
    this.show({ type: 'error', message, title, duration });
  }

  warning(message: string, title?: string, duration = 4000): void {
    this.show({ type: 'warning', message, title, duration });
  }

  info(message: string, title?: string, duration = 3000): void {
    this.show({ type: 'info', message, title, duration });
  }
}
```

**toast.component.ts**
```typescript
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { ToastService, Toast } from './toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed top-4 right-4 z-50 space-y-4 max-w-md w-full">
      <div
        *ngFor="let toast of toasts"
        [class]="getToastClasses(toast)"
      >
        <div class="flex items-start">
          <!-- Icon -->
          <div class="flex-shrink-0">
            <svg *ngIf="toast.type === 'success'" class="h-6 w-6 text-success-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            <svg *ngIf="toast.type === 'error'" class="h-6 w-6 text-danger-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            <svg *ngIf="toast.type === 'warning'" class="h-6 w-6 text-warning-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
            </svg>
            <svg *ngIf="toast.type === 'info'" class="h-6 w-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>

          <!-- Content -->
          <div class="ml-3 flex-1">
            <p *ngIf="toast.title" class="text-sm font-medium" [class]="getTitleClasses(toast)">
              {{ toast.title }}
            </p>
            <p class="text-sm" [class]="getMessageClasses(toast)">
              {{ toast.message }}
            </p>
            <div *ngIf="toast.action" class="mt-2">
              <button
                type="button"
                (click)="toast.action.onClick()"
                class="text-sm font-medium underline hover:no-underline"
                [class]="getActionClasses(toast)"
              >
                {{ toast.action.label }}
              </button>
            </div>
          </div>

          <!-- Close Button -->
          <div class="ml-4 flex-shrink-0 flex">
            <button
              type="button"
              (click)="removeToast(toast.id)"
              class="inline-flex text-gray-400 hover:text-gray-500 focus:outline-none"
            >
              <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ToastContainerComponent implements OnInit, OnDestroy {
  toasts: Toast[] = [];
  private subscription?: Subscription;
  private timers = new Map<string, any>();

  constructor(private toastService: ToastService) {}

  ngOnInit(): void {
    this.subscription = this.toastService.toast$.subscribe(toast => {
      this.toasts.push(toast);
      
      if (toast.duration && toast.duration > 0) {
        const timer = setTimeout(() => {
          this.removeToast(toast.id);
        }, toast.duration);
        this.timers.set(toast.id, timer);
      }
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
    this.timers.forEach(timer => clearTimeout(timer));
  }

  getToastClasses(toast: Toast): string {
    const baseClasses = 'pointer-events-auto w-full max-w-sm overflow-hidden rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 animate-slide-in';
    const bgClasses = {
      success: 'bg-white',
      error: 'bg-white',
      warning: 'bg-white',
      info: 'bg-white'
    };
    return `${baseClasses} ${bgClasses[toast.type]}`;
  }

  getTitleClasses(toast: Toast): string {
    const colors = {
      success: 'text-success-800',
      error: 'text-danger-800',
      warning: 'text-warning-800',
      info: 'text-blue-800'
    };
    return colors[toast.type];
  }

  getMessageClasses(toast: Toast): string {
    const colors = {
      success: 'text-success-700',
      error: 'text-danger-700',
      warning: 'text-warning-700',
      info: 'text-blue-700'
    };
    return colors[toast.type];
  }

  getActionClasses(toast: Toast): string {
    const colors = {
      success: 'text-success-600 hover:text-success-500',
      error: 'text-danger-600 hover:text-danger-500',
      warning: 'text-warning-600 hover:text-warning-500',
      info: 'text-blue-600 hover:text-blue-500'
    };
    return colors[toast.type];
  }

  removeToast(id: string): void {
    const timer = this.timers.get(id);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
    this.toasts = this.toasts.filter(t => t.id !== id);
  }
}
```

**Usage:**
```typescript
// In app.component.html (root)
<app-toast-container></app-toast-container>

// In any component
constructor(private toastService: ToastService) {}

showSuccess(): void {
  this.toastService.success('Changes saved successfully!');
}

showError(): void {
  this.toastService.error('Something went wrong', 'Error');
}

showWithAction(): void {
  this.toastService.show({
    type: 'info',
    message: 'New update available',
    action: {
      label: 'Refresh',
      onClick: () => window.location.reload()
    }
  });
}
```

### 3.10 Progress Bar Component

**progress-bar.component.ts**
```typescript
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ProgressVariant = 'primary' | 'success' | 'warning' | 'danger';
export type ProgressSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-progress-bar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="w-full">
      <!-- Label -->
      <div *ngIf="label || showPercentage" class="flex justify-between mb-1">
        <span *ngIf="label" class="text-sm font-medium text-gray-700">{{ label }}</span>
        <span *ngIf="showPercentage" class="text-sm font-medium text-gray-700">{{ value }}%</span>
      </div>

      <!-- Progress Bar -->
      <div [class]="containerClasses">
        <div
          [class]="barClasses"
          [style.width.%]="value"
          [attr.role]="'progressbar'"
          [attr.aria-valuenow]="value"
          [attr.aria-valuemin]="0"
          [attr.aria-valuemax]="max"
        >
          <span *ngIf="showValue && size !== 'sm'" class="px-2 text-xs font-semibold text-white">
            {{ value }}%
          </span>
        </div>
      </div>

      <!-- Helper Text -->
      <p *ngIf="helperText" class="mt-1 text-xs text-gray-500">
        {{ helperText }}
      </p>
    </div>
  `
})
export class ProgressBarComponent {
  @Input() value = 0;
  @Input() max = 100;
  @Input() label = '';
  @Input() helperText = '';
  @Input() variant: ProgressVariant = 'primary';
  @Input() size: ProgressSize = 'md';
  @Input() showPercentage = false;
  @Input() showValue = false;
  @Input() animated = false;
  @Input() striped = false;

  get containerClasses(): string {
    const baseClasses = 'w-full bg-gray-200 rounded-full overflow-hidden';
    const sizeClasses = {
      sm: 'h-1.5',
      md: 'h-2.5',
      lg: 'h-4'
    };
    return `${baseClasses} ${sizeClasses[this.size]}`;
  }

  get barClasses(): string {
    const baseClasses = 'h-full transition-all duration-300 ease-in-out flex items-center justify-end';
    const variantClasses = this.getVariantClasses();
    const animatedClasses = this.animated ? 'animate-pulse' : '';
    const stripedClasses = this.striped ? 'bg-gradient-to-r' : '';
    
    return `${baseClasses} ${variantClasses} ${animatedClasses} ${stripedClasses}`;
  }

  private getVariantClasses(): string {
    const variants = {
      primary: 'bg-primary-600',
      success: 'bg-success-600',
      warning: 'bg-warning-600',
      danger: 'bg-danger-600'
    };
    return variants[this.variant];
  }
}
```

**Usage:**
```html
<!-- Basic progress -->
<app-progress-bar [value]="45"></app-progress-bar>

<!-- With label and percentage -->
<app-progress-bar
  label="Upload Progress"
  [value]="uploadProgress"
  [showPercentage]="true"
  variant="primary"
  size="md"
></app-progress-bar>

<!-- Animated progress -->
<app-progress-bar
  [value]="70"
  variant="success"
  [animated]="true"
  [striped]="true"
></app-progress-bar>

<!-- Different variants -->
<app-progress-bar [value]="30" variant="warning"></app-progress-bar>
<app-progress-bar [value]="90" variant="danger"></app-progress-bar>
```

### 3.11 Tabs Component

**tabs.component.ts**
```typescript
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface Tab {
  id: string;
  label: string;
  icon?: string;
  badge?: number;
  disabled?: boolean;
}

@Component({
  selector: 'app-tabs',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="w-full">
      <!-- Tab List -->
      <div [class]="tabListClasses">
        <nav class="-mb-px flex space-x-8" aria-label="Tabs">
          <button
            *ngFor="let tab of tabs"
            type="button"
            (click)="selectTab(tab.id)"
            [disabled]="tab.disabled"
            [class]="getTabClasses(tab)"
          >
            <!-- Icon -->
            <svg *ngIf="tab.icon" class="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="tab.icon"/>
            </svg>
            
            <!-- Label -->
            <span>{{ tab.label }}</span>
            
            <!-- Badge -->
            <span
              *ngIf="tab.badge !== undefined"
              [class]="getBadgeClasses(tab)"
            >
              {{ tab.badge }}
            </span>
          </button>
        </nav>
      </div>

      <!-- Tab Content -->
      <div class="mt-4">
        <ng-content></ng-content>
      </div>
    </div>
  `
})
export class TabsComponent {
  @Input() tabs: Tab[] = [];
  @Input() activeTab = '';
  @Input() variant: 'line' | 'pills' = 'line';
  
  @Output() tabChange = new EventEmitter<string>();

  get tabListClasses(): string {
    return this.variant === 'line'
      ? 'border-b border-gray-200'
      : 'bg-gray-100 p-1 rounded-lg';
  }

  getTabClasses(tab: Tab): string {
    const isActive = this.activeTab === tab.id;
    
    if (this.variant === 'line') {
      const baseClasses = 'inline-flex items-center border-b-2 px-1 py-4 text-sm font-medium transition-colors';
      const activeClasses = isActive
        ? 'border-primary-600 text-primary-600'
        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700';
      const disabledClasses = tab.disabled ? 'opacity-50 cursor-not-allowed' : '';
      
      return `${baseClasses} ${activeClasses} ${disabledClasses}`;
    } else {
      const baseClasses = 'inline-flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors';
      const activeClasses = isActive
        ? 'bg-white text-gray-900 shadow-sm'
        : 'text-gray-600 hover:text-gray-900';
      const disabledClasses = tab.disabled ? 'opacity-50 cursor-not-allowed' : '';
      
      return `${baseClasses} ${activeClasses} ${disabledClasses}`;
    }
  }

  getBadgeClasses(tab: Tab): string {
    const isActive = this.activeTab === tab.id;
    const baseClasses = 'ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium';
    const activeClasses = isActive
      ? 'bg-primary-100 text-primary-600'
      : 'bg-gray-200 text-gray-600';
    
    return `${baseClasses} ${activeClasses}`;
  }

  selectTab(id: string): void {
    const tab = this.tabs.find(t => t.id === id);
    if (tab && !tab.disabled) {
      this.activeTab = id;
      this.tabChange.emit(id);
    }
  }
}
```

**tab-panel.component.ts**
```typescript
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-tab-panel',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="active" [@fadeIn] class="animate-fade-in">
      <ng-content></ng-content>
    </div>
  `
})
export class TabPanelComponent {
  @Input() id = '';
  @Input() active = false;
}
```

**Usage:**
```typescript
// Component
export class MyComponent {
  tabs: Tab[] = [
    { id: 'profile', label: 'Profile', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
    { id: 'settings', label: 'Settings', badge: 3 },
    { id: 'billing', label: 'Billing' },
    { id: 'team', label: 'Team', disabled: true }
  ];
  
  activeTab = 'profile';
  
  onTabChange(tabId: string): void {
    this.activeTab = tabId;
  }
}
```

```html
<app-tabs
  [tabs]="tabs"
  [(activeTab)]="activeTab"
  variant="line"
  (tabChange)="onTabChange($event)"
>
  <app-tab-panel [id]="'profile'" [active]="activeTab === 'profile'">
    <h3 class="text-lg font-semibold">Profile Content</h3>
    <p>Your profile information...</p>
  </app-tab-panel>
  
  <app-tab-panel [id]="'settings'" [active]="activeTab === 'settings'">
    <h3 class="text-lg font-semibold">Settings Content</h3>
    <p>Your settings...</p>
  </app-tab-panel>
  
  <app-tab-panel [id]="'billing'" [active]="activeTab === 'billing'">
    <h3 class="text-lg font-semibold">Billing Content</h3>
    <p>Your billing information...</p>
  </app-tab-panel>
</app-tabs>
```

### 3.12 Avatar Component

**avatar.component.ts**
```typescript
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

@Component({
  selector: 'app-avatar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div [class]="containerClasses">
      <!-- Image Avatar -->
      <img
        *ngIf="src && !imageError"
        [src]="src"
        [alt]="alt"
        (error)="onImageError()"
        [class]="imageClasses"
      />
      
      <!-- Initials Avatar -->
      <span
        *ngIf="!src || imageError"
        [class]="initialsClasses"
      >
        {{ initials }}
      </span>
      
      <!-- Status Indicator -->
      <span
        *ngIf="status"
        [class]="statusClasses"
      ></span>
    </div>
  `
})
export class AvatarComponent {
  @Input() src = '';
  @Input() alt = '';
  @Input() name = '';
  @Input() size: AvatarSize = 'md';
  @Input() status?: 'online' | 'offline' | 'busy' | 'away';
  @Input() rounded: 'full' | 'md' | 'lg' = 'full';
  @Input() customClass = '';

  imageError = false;

  get initials(): string {
    if (!this.name) return '?';
    
    const parts = this.name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  }

  get containerClasses(): string {
    const baseClasses = 'relative inline-flex items-center justify-center flex-shrink-0';
    const sizeClasses = this.getSizeClasses();
    const roundedClasses = {
      full: 'rounded-full',
      md: 'rounded-md',
      lg: 'rounded-lg'
    };
    
    return `${baseClasses} ${sizeClasses} ${roundedClasses[this.rounded]} ${this.customClass}`;
  }

  get imageClasses(): string {
    const roundedClasses = {
      full: 'rounded-full',
      md: 'rounded-md',
      lg: 'rounded-lg'
    };
    return `h-full w-full object-cover ${roundedClasses[this.rounded]}`;
  }

  get initialsClasses(): string {
    const baseClasses = 'flex items-center justify-center h-full w-full bg-gray-300 text-gray-700 font-medium';
    const sizeClasses = this.getTextSizeClasses();
    const roundedClasses = {
      full: 'rounded-full',
      md: 'rounded-md',
      lg: 'rounded-lg'
    };
    
    return `${baseClasses} ${sizeClasses} ${roundedClasses[this.rounded]}`;
  }

  get statusClasses(): string {
    const baseClasses = 'absolute bottom-0 right-0 block rounded-full ring-2 ring-white';
    const sizeClasses = this.getStatusSizeClasses();
    const colorClasses = {
      online: 'bg-success-500',
      offline: 'bg-gray-400',
      busy: 'bg-danger-500',
      away: 'bg-warning-500'
    };
    
    return `${baseClasses} ${sizeClasses} ${colorClasses[this.status!]}`;
  }

  private getSizeClasses(): string {
    const sizes = {
      xs: 'h-6 w-6',
      sm: 'h-8 w-8',
      md: 'h-10 w-10',
      lg: 'h-12 w-12',
      xl: 'h-16 w-16',
      '2xl': 'h-24 w-24'
    };
    return sizes[this.size];
  }

  private getTextSizeClasses(): string {
    const sizes = {
      xs: 'text-xs',
      sm: 'text-sm',
      md: 'text-base',
      lg: 'text-lg',
      xl: 'text-xl',
      '2xl': 'text-3xl'
    };
    return sizes[this.size];
  }

  private getStatusSizeClasses(): string {
    const sizes = {
      xs: 'h-1.5 w-1.5',
      sm: 'h-2 w-2',
      md: 'h-2.5 w-2.5',
      lg: 'h-3 w-3',
      xl: 'h-4 w-4',
      '2xl': 'h-5 w-5'
    };
    return sizes[this.size];
  }

  onImageError(): void {
    this.imageError = true;
  }
}
```

**avatar-group.component.ts**
```typescript
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvatarComponent } from './avatar.component';

export interface AvatarUser {
  src?: string;
  name: string;
  alt?: string;
}

@Component({
  selector: 'app-avatar-group',
  standalone: true,
  imports: [CommonModule, AvatarComponent],
  template: `
    <div class="flex -space-x-2">
      <app-avatar
        *ngFor="let user of visibleUsers; let i = index"
        [src]="user.src || ''"
        [name]="user.name"
        [alt]="user.alt || user.name"
        [size]="size"
        [class]="'ring-2 ring-white z-' + (visibleUsers.length - i)"
      ></app-avatar>
      
      <div
        *ngIf="remainingCount > 0"
        [class]="remainingClasses"
      >
        <span class="text-xs font-medium text-gray-700">+{{ remainingCount }}</span>
      </div>
    </div>
  `
})
export class AvatarGroupComponent {
  @Input() users: AvatarUser[] = [];
  @Input() max = 3;
  @Input() size: AvatarSize = 'md';

  get visibleUsers(): AvatarUser[] {
    return this.users.slice(0, this.max);
  }

  get remainingCount(): number {
    return Math.max(0, this.users.length - this.max);
  }

  get remainingClasses(): string {
    const sizeClasses = {
      xs: 'h-6 w-6 text-xs',
      sm: 'h-8 w-8 text-xs',
      md: 'h-10 w-10 text-sm',
      lg: 'h-12 w-12 text-base',
      xl: 'h-16 w-16 text-lg',
      '2xl': 'h-24 w-24 text-xl'
    };
    
    return `flex items-center justify-center rounded-full bg-gray-100 ring-2 ring-white ${sizeClasses[this.size]}`;
  }
}
```

**Usage:**
```html
<!-- Avatar with image -->
<app-avatar
  src="https://i.pravatar.cc/150?img=1"
  name="John Doe"
  size="md"
  status="online"
></app-avatar>

<!-- Avatar with initials -->
<app-avatar
  name="Jane Smith"
  size="lg"
></app-avatar>

<!-- Avatar group -->
<app-avatar-group
  [users]="teamMembers"
  [max]="3"
  size="md"
></app-avatar-group>
```

### 3.13 Chip/Tag Component

**chip.component.ts**
```typescript
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ChipVariant = 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'gray';
export type ChipSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-chip',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span [class]="chipClasses">
      <!-- Icon/Avatar Left -->
      <ng-content select="[chipLeft]"></ng-content>
      
      <!-- Label -->
      <span>{{ label }}</span>
      
      <!-- Remove Button -->
      <button
        *ngIf="removable"
        type="button"
        (click)="onRemove($event)"
        [class]="removeButtonClasses"
      >
        <svg class="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/>
        </svg>
      </button>
      
      <!-- Icon Right -->
      <ng-content select="[chipRight]"></ng-content>
    </span>
  `
})
export class ChipComponent {
  @Input() label = '';
  @Input() variant: ChipVariant = 'gray';
  @Input() size: ChipSize = 'md';
  @Input() removable = false;
  @Input() clickable = false;
  @Input() customClass = '';
  
  @Output() removed = new EventEmitter<void>();
  @Output() clicked = new EventEmitter<void>();

  get chipClasses(): string {
    const baseClasses = 'inline-flex items-center gap-x-1.5 rounded-full font-medium transition-all';
    const sizeClasses = this.getSizeClasses();
    const variantClasses = this.getVariantClasses();
    const clickableClasses = this.clickable ? 'cursor-pointer hover:opacity-80' : '';
    
    return `${baseClasses} ${sizeClasses} ${variantClasses} ${clickableClasses} ${this.customClass}`;
  }

  get removeButtonClasses(): string {
    return 'ml-0.5 inline-flex items-center justify-center hover:bg-black hover:bg-opacity-10 rounded-full p-0.5 transition-colors';
  }

  private getSizeClasses(): string {
    const sizes = {
      sm: 'px-2 py-0.5 text-xs',
      md: 'px-2.5 py-1 text-sm',
      lg: 'px-3 py-1.5 text-base'
    };
    return sizes[this.size];
  }

  private getVariantClasses(): string {
    const variants = {
      primary: 'bg-primary-100 text-primary-800',
      secondary: 'bg-secondary-100 text-secondary-800',
      success: 'bg-success-100 text-success-800',
      danger: 'bg-danger-100 text-danger-800',
      warning: 'bg-warning-100 text-warning-800',
      gray: 'bg-gray-100 text-gray-800'
    };
    return variants[this.variant];
  }

  onRemove(event: Event): void {
    event.stopPropagation();
    this.removed.emit();
  }
}
```

**Usage:**
```html
<!-- Basic chips -->
<app-chip label="TypeScript" variant="primary"></app-chip>
<app-chip label="Angular" variant="success"></app-chip>

<!-- Removable chip -->
<app-chip
  label="JavaScript"
  variant="gray"
  [removable]="true"
  (removed)="onTagRemove('javascript')"
></app-chip>

<!-- Chip with icon -->
<app-chip label="Admin" variant="danger">
  <svg chipLeft class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
    <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/>
  </svg>
</app-chip>

<!-- Clickable chip -->
<app-chip
  label="Click me"
  variant="primary"
  [clickable]="true"
  (clicked)="onChipClick()"
></app-chip>
```

Pokračuji s dalšími komponenty...