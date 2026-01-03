# PostHub.work - Complete Components Library - PART 3

## 6. LOADING & SKELETON STATES

### 6.1 Spinner/Loader Component

**spinner.component.ts**
```typescript
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type SpinnerSize = 'sm' | 'md' | 'lg' | 'xl';
export type SpinnerVariant = 'primary' | 'white' | 'gray';

@Component({
  selector: 'app-spinner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div [class]="containerClasses">
      <svg [class]="spinnerClasses" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      <span *ngIf="label" [class]="labelClasses">{{ label }}</span>
    </div>
  `
})
export class SpinnerComponent {
  @Input() size: SpinnerSize = 'md';
  @Input() variant: SpinnerVariant = 'primary';
  @Input() label = '';
  @Input() centered = false;

  get containerClasses(): string {
    const baseClasses = 'flex items-center';
    const centeredClasses = this.centered ? 'justify-center w-full' : '';
    const directionClasses = this.label ? 'flex-col space-y-2' : '';
    return `${baseClasses} ${centeredClasses} ${directionClasses}`;
  }

  get spinnerClasses(): string {
    const baseClasses = 'animate-spin';
    const sizeClasses = this.getSizeClasses();
    const colorClasses = this.getColorClasses();
    return `${baseClasses} ${sizeClasses} ${colorClasses}`;
  }

  get labelClasses(): string {
    const baseClasses = 'text-sm font-medium';
    const colorClasses = {
      primary: 'text-primary-600',
      white: 'text-white',
      gray: 'text-gray-600'
    };
    return `${baseClasses} ${colorClasses[this.variant]}`;
  }

  private getSizeClasses(): string {
    const sizes = {
      sm: 'h-4 w-4',
      md: 'h-8 w-8',
      lg: 'h-12 w-12',
      xl: 'h-16 w-16'
    };
    return sizes[this.size];
  }

  private getColorClasses(): string {
    const colors = {
      primary: 'text-primary-600',
      white: 'text-white',
      gray: 'text-gray-600'
    };
    return colors[this.variant];
  }
}
```

### 6.2 Skeleton Loader Component

**skeleton.component.ts**
```typescript
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type SkeletonShape = 'text' | 'circle' | 'rectangle';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div [class]="skeletonClasses" [style.width]="width" [style.height]="height"></div>
  `
})
export class SkeletonComponent {
  @Input() shape: SkeletonShape = 'text';
  @Input() width = '100%';
  @Input() height?: string;
  @Input() animated = true;
  @Input() customClass = '';

  get skeletonClasses(): string {
    const baseClasses = 'bg-gray-200';
    const shapeClasses = this.getShapeClasses();
    const animationClasses = this.animated ? 'animate-pulse' : '';
    return `${baseClasses} ${shapeClasses} ${animationClasses} ${this.customClass}`;
  }

  private getShapeClasses(): string {
    const shapes = {
      text: 'h-4 rounded',
      circle: 'rounded-full',
      rectangle: 'rounded-lg'
    };
    return shapes[this.shape];
  }
}
```

**skeleton-card.component.ts**
```typescript
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SkeletonComponent } from './skeleton.component';

@Component({
  selector: 'app-skeleton-card',
  standalone: true,
  imports: [CommonModule, SkeletonComponent],
  template: `
    <div class="card-base p-6 space-y-4">
      <!-- Header -->
      <div class="flex items-center space-x-4">
        <app-skeleton shape="circle" width="48px" height="48px"></app-skeleton>
        <div class="flex-1 space-y-2">
          <app-skeleton shape="text" width="40%"></app-skeleton>
          <app-skeleton shape="text" width="60%"></app-skeleton>
        </div>
      </div>

      <!-- Content -->
      <div class="space-y-3">
        <app-skeleton shape="text" width="100%"></app-skeleton>
        <app-skeleton shape="text" width="90%"></app-skeleton>
        <app-skeleton shape="text" width="75%"></app-skeleton>
      </div>

      <!-- Image -->
      <app-skeleton *ngIf="showImage" shape="rectangle" height="200px"></app-skeleton>

      <!-- Footer -->
      <div class="flex justify-between">
        <app-skeleton shape="text" width="80px"></app-skeleton>
        <app-skeleton shape="text" width="100px"></app-skeleton>
      </div>
    </div>
  `
})
export class SkeletonCardComponent {
  @Input() showImage = false;
}
```

**Usage:**
```html
<!-- Spinner -->
<app-spinner size="md" variant="primary" label="Loading..."></app-spinner>

<!-- Centered full-page spinner -->
<div class="flex items-center justify-center h-screen">
  <app-spinner size="xl" variant="primary" label="Loading content..."></app-spinner>
</div>

<!-- Skeleton -->
<app-skeleton shape="text" width="200px"></app-skeleton>
<app-skeleton shape="circle" width="50px" height="50px"></app-skeleton>
<app-skeleton shape="rectangle" height="300px"></app-skeleton>

<!-- Skeleton Card (pre-made) -->
<app-skeleton-card [showImage]="true"></app-skeleton-card>
```

### 6.3 Accordion Component

**accordion.component.ts**
```typescript
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface AccordionItem {
  id: string;
  title: string;
  content?: string;
  isOpen?: boolean;
}

@Component({
  selector: 'app-accordion',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="divide-y divide-gray-200 border border-gray-200 rounded-lg">
      <div *ngFor="let item of items; let i = index" class="border-gray-200">
        <!-- Header -->
        <button
          type="button"
          (click)="toggle(i)"
          class="flex w-full items-center justify-between px-6 py-4 text-left hover:bg-gray-50 transition-colors"
        >
          <span class="text-sm font-medium text-gray-900">{{ item.title }}</span>
          <svg
            class="h-5 w-5 text-gray-500 transition-transform duration-200"
            [class.rotate-180]="item.isOpen"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
          </svg>
        </button>

        <!-- Content -->
        <div
          *ngIf="item.isOpen"
          class="px-6 py-4 bg-gray-50 text-sm text-gray-700 animate-fade-in"
        >
          <ng-container *ngIf="item.content">
            {{ item.content }}
          </ng-container>
          <ng-container *ngIf="!item.content">
            <ng-content [select]="'[accordion-' + item.id + ']'"></ng-content>
          </ng-container>
        </div>
      </div>
    </div>
  `
})
export class AccordionComponent {
  @Input() items: AccordionItem[] = [];
  @Input() allowMultiple = false;

  toggle(index: number): void {
    if (!this.allowMultiple) {
      // Close all except current
      this.items.forEach((item, i) => {
        item.isOpen = i === index ? !item.isOpen : false;
      });
    } else {
      this.items[index].isOpen = !this.items[index].isOpen;
    }
  }
}
```

**Usage:**
```typescript
export class MyComponent {
  faqItems: AccordionItem[] = [
    {
      id: 'faq1',
      title: 'What is PostHub?',
      content: 'PostHub is an AI-powered content automation platform...',
      isOpen: false
    },
    {
      id: 'faq2',
      title: 'How does pricing work?',
      content: 'We offer four tiers: TRIAL, BASIC, PRO, and ULTIMATE...',
      isOpen: false
    }
  ];
}
```

```html
<app-accordion [items]="faqItems" [allowMultiple]="false"></app-accordion>
```

## 7. NAVIGATION COMPONENTS

### 7.1 Sidebar Navigation

**sidebar.component.ts**
```typescript
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

export interface SidebarItem {
  label: string;
  icon?: string;
  route?: string;
  badge?: number;
  children?: SidebarItem[];
  isOpen?: boolean;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside [class]="sidebarClasses">
      <!-- Logo / Header -->
      <div class="px-6 py-5 border-b border-gray-200">
        <ng-content select="[sidebarHeader]"></ng-content>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        <div *ngFor="let item of items">
          <!-- Parent Item -->
          <button
            *ngIf="!item.children"
            type="button"
            [routerLink]="item.route"
            routerLinkActive="bg-primary-50 text-primary-700"
            [routerLinkActiveOptions]="{ exact: false }"
            [class]="getItemClasses()"
          >
            <svg *ngIf="item.icon" class="mr-3 h-5 w-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="item.icon"/>
            </svg>
            <span class="flex-1 text-left">{{ item.label }}</span>
            <span *ngIf="item.badge" class="ml-auto inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
              {{ item.badge }}
            </span>
          </button>

          <!-- Parent with Children -->
          <div *ngIf="item.children">
            <button
              type="button"
              (click)="toggleSubmenu(item)"
              [class]="getItemClasses()"
            >
              <svg *ngIf="item.icon" class="mr-3 h-5 w-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="item.icon"/>
              </svg>
              <span class="flex-1 text-left">{{ item.label }}</span>
              <svg
                class="ml-auto h-5 w-5 transition-transform duration-200"
                [class.rotate-90]="item.isOpen"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd"/>
              </svg>
            </button>

            <!-- Submenu -->
            <div *ngIf="item.isOpen" class="ml-11 mt-1 space-y-1">
              <a
                *ngFor="let child of item.children"
                [routerLink]="child.route"
                routerLinkActive="text-primary-700 font-medium"
                class="block px-3 py-2 text-sm text-gray-600 rounded-md hover:text-gray-900 hover:bg-gray-50 transition-colors"
              >
                {{ child.label }}
              </a>
            </div>
          </div>
        </div>
      </nav>

      <!-- Footer -->
      <div class="px-6 py-4 border-t border-gray-200">
        <ng-content select="[sidebarFooter]"></ng-content>
      </div>
    </aside>
  `
})
export class SidebarComponent {
  @Input() items: SidebarItem[] = [];
  @Input() collapsed = false;
  
  @Output() itemClick = new EventEmitter<SidebarItem>();

  get sidebarClasses(): string {
    const baseClasses = 'flex flex-col h-full bg-white border-r border-gray-200 transition-all duration-300';
    const widthClasses = this.collapsed ? 'w-20' : 'w-64';
    return `${baseClasses} ${widthClasses}`;
  }

  getItemClasses(): string {
    return 'flex w-full items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-gray-50 hover:text-gray-900 transition-colors';
  }

  toggleSubmenu(item: SidebarItem): void {
    item.isOpen = !item.isOpen;
  }
}
```

**Usage:**
```typescript
export class AppComponent {
  sidebarItems: SidebarItem[] = [
    {
      label: 'Dashboard',
      icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
      route: '/dashboard'
    },
    {
      label: 'Companies',
      icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4',
      route: '/companies'
    },
    {
      label: 'Content',
      icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
      badge: 5,
      children: [
        { label: 'Topics', route: '/content/topics' },
        { label: 'Blog Posts', route: '/content/blogs' },
        { label: 'Social Posts', route: '/content/social' },
        { label: 'Calendar', route: '/content/calendar' }
      ]
    },
    {
      label: 'Billing',
      icon: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z',
      route: '/billing'
    }
  ];
}
```

```html
<app-sidebar [items]="sidebarItems">
  <div sidebarHeader class="flex items-center">
    <span class="text-xl font-bold text-primary-600">PostHub</span>
  </div>
  
  <div sidebarFooter>
    <app-button variant="ghost" fullWidth="true" size="sm">
      Settings
    </app-button>
  </div>
</app-sidebar>
```

### 7.2 Breadcrumb Component

**breadcrumb.component.ts**
```typescript
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

export interface BreadcrumbItem {
  label: string;
  route?: string;
  icon?: string;
}

@Component({
  selector: 'app-breadcrumb',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="flex" aria-label="Breadcrumb">
      <ol class="flex items-center space-x-2">
        <li *ngFor="let item of items; let last = last; let i = index">
          <div class="flex items-center">
            <!-- Separator -->
            <svg
              *ngIf="i > 0"
              class="h-5 w-5 flex-shrink-0 text-gray-400 mr-2"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd"/>
            </svg>

            <!-- Link or Text -->
            <a
              *ngIf="!last && item.route"
              [routerLink]="item.route"
              class="text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
            >
              <svg *ngIf="item.icon" class="inline-block h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="item.icon"/>
              </svg>
              {{ item.label }}
            </a>
            <span
              *ngIf="last || !item.route"
              class="text-sm font-medium text-gray-900"
              aria-current="page"
            >
              {{ item.label }}
            </span>
          </div>
        </li>
      </ol>
    </nav>
  `
})
export class BreadcrumbComponent {
  @Input() items: BreadcrumbItem[] = [];
}
```

**Usage:**
```typescript
export class CompanyDetailComponent {
  breadcrumbs: BreadcrumbItem[] = [
    { label: 'Dashboard', route: '/dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { label: 'Companies', route: '/companies' },
    { label: 'Acme Corporation' }
  ];
}
```

```html
<app-breadcrumb [items]="breadcrumbs"></app-breadcrumb>
```

## 8. FEATURE-SPECIFIC COMPONENTS

### 8.1 Dashboard KPI Card

**kpi-card.component.ts**
```typescript
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type TrendDirection = 'up' | 'down' | 'neutral';

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card-base p-6">
      <div class="flex items-center justify-between">
        <div class="flex-1">
          <p class="text-sm font-medium text-gray-600">{{ label }}</p>
          <div class="mt-2 flex items-baseline">
            <p class="text-3xl font-semibold text-gray-900">{{ value }}</p>
            <p *ngIf="unit" class="ml-2 text-sm text-gray-500">{{ unit }}</p>
          </div>
          
          <!-- Trend -->
          <div *ngIf="trend !== undefined" class="mt-2 flex items-center">
            <svg
              *ngIf="trendDirection === 'up'"
              class="h-5 w-5 text-success-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/>
            </svg>
            <svg
              *ngIf="trendDirection === 'down'"
              class="h-5 w-5 text-danger-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"/>
            </svg>
            <span [class]="trendClasses" class="ml-2 text-sm font-medium">
              {{ trend > 0 ? '+' : '' }}{{ trend }}%
            </span>
            <span *ngIf="trendLabel" class="ml-2 text-sm text-gray-500">{{ trendLabel }}</span>
          </div>
        </div>

        <!-- Icon -->
        <div *ngIf="icon" [class]="iconContainerClasses">
          <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="icon"/>
          </svg>
        </div>
      </div>

      <!-- Footer -->
      <div *ngIf="footerText" class="mt-4 pt-4 border-t border-gray-200">
        <p class="text-xs text-gray-500">{{ footerText }}</p>
      </div>
    </div>
  `
})
export class KpiCardComponent {
  @Input() label = '';
  @Input() value: string | number = 0;
  @Input() unit = '';
  @Input() trend?: number;
  @Input() trendLabel = '';
  @Input() icon?: string;
  @Input() iconColor: 'primary' | 'success' | 'warning' | 'danger' = 'primary';
  @Input() footerText = '';

  get trendDirection(): TrendDirection {
    if (!this.trend) return 'neutral';
    return this.trend > 0 ? 'up' : this.trend < 0 ? 'down' : 'neutral';
  }

  get trendClasses(): string {
    const classes = {
      up: 'text-success-600',
      down: 'text-danger-600',
      neutral: 'text-gray-600'
    };
    return classes[this.trendDirection];
  }

  get iconContainerClasses(): string {
    const baseClasses = 'flex h-12 w-12 items-center justify-center rounded-lg';
    const colorClasses = {
      primary: 'bg-primary-100 text-primary-600',
      success: 'bg-success-100 text-success-600',
      warning: 'bg-warning-100 text-warning-600',
      danger: 'bg-danger-100 text-danger-600'
    };
    return `${baseClasses} ${colorClasses[this.iconColor]}`;
  }
}
```

**Usage:**
```html
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  <app-kpi-card
    label="Total Revenue"
    value="147,500"
    unit="Kč"
    [trend]="12.5"
    trendLabel="vs last month"
    icon="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    iconColor="success"
    footerText="Last updated: 2 hours ago"
  ></app-kpi-card>

  <app-kpi-card
    label="Active Supervisors"
    [value]="234"
    [trend]="-3.2"
    trendLabel="vs last month"
    icon="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
    iconColor="primary"
  ></app-kpi-card>

  <app-kpi-card
    label="Content Generated"
    [value]="1248"
    unit="posts"
    [trend]="18.7"
    trendLabel="this month"
    icon="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
    iconColor="warning"
  ></app-kpi-card>

  <app-kpi-card
    label="System Health"
    value="99.9"
    unit="%"
    [trend]="0.1"
    icon="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
    iconColor="success"
  ></app-kpi-card>
</div>
```

### 8.2 Content Calendar Component

**calendar.component.ts**
```typescript
import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface CalendarEvent {
  id: string;
  date: Date;
  title: string;
  type?: 'blog' | 'social' | 'topic';
  status?: 'pending' | 'approved' | 'published' | 'failed';
}

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card-base">
      <!-- Header -->
      <div class="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h3 class="text-lg font-semibold text-gray-900">{{ currentMonth }}</h3>
        <div class="flex items-center space-x-2">
          <button
            type="button"
            (click)="previousMonth()"
            class="p-2 hover:bg-gray-100 rounded-md transition-colors"
          >
            <svg class="h-5 w-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
          </button>
          <button
            type="button"
            (click)="today()"
            class="px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
          >
            Today
          </button>
          <button
            type="button"
            (click)="nextMonth()"
            class="p-2 hover:bg-gray-100 rounded-md transition-colors"
          >
            <svg class="h-5 w-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
            </svg>
          </button>
        </div>
      </div>

      <!-- Calendar Grid -->
      <div class="p-6">
        <!-- Day Headers -->
        <div class="grid grid-cols-7 gap-px mb-2">
          <div *ngFor="let day of weekDays" class="py-2 text-center text-xs font-semibold text-gray-600">
            {{ day }}
          </div>
        </div>

        <!-- Calendar Days -->
        <div class="grid grid-cols-7 gap-px bg-gray-200 rounded-lg overflow-hidden">
          <div
            *ngFor="let day of calendarDays"
            [class]="getDayClasses(day)"
            (click)="selectDay(day)"
          >
            <div class="p-2">
              <span [class]="getDateClasses(day)">
                {{ day.date.getDate() }}
              </span>

              <!-- Events -->
              <div *ngIf="day.events.length > 0" class="mt-1 space-y-1">
                <div
                  *ngFor="let event of day.events.slice(0, 3)"
                  [class]="getEventClasses(event)"
                  (click)="eventClick.emit(event); $event.stopPropagation()"
                >
                  <span class="text-xs truncate block">{{ event.title }}</span>
                </div>
                <div *ngIf="day.events.length > 3" class="text-xs text-gray-500">
                  +{{ day.events.length - 3 }} more
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class CalendarComponent implements OnInit {
  @Input() events: CalendarEvent[] = [];
  @Output() dayClick = new EventEmitter<Date>();
  @Output() eventClick = new EventEmitter<CalendarEvent>();

  currentDate = new Date();
  calendarDays: { date: Date; isCurrentMonth: boolean; events: CalendarEvent[] }[] = [];
  weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  ngOnInit(): void {
    this.generateCalendar();
  }

  get currentMonth(): string {
    return this.currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  generateCalendar(): void {
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const prevMonthLastDay = new Date(year, month, 0);
    
    const startingDayOfWeek = firstDay.getDay();
    const totalDays = lastDay.getDate();
    
    this.calendarDays = [];
    
    // Previous month days
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const date = new Date(year, month - 1, prevMonthLastDay.getDate() - i);
      this.calendarDays.push({
        date,
        isCurrentMonth: false,
        events: this.getEventsForDate(date)
      });
    }
    
    // Current month days
    for (let i = 1; i <= totalDays; i++) {
      const date = new Date(year, month, i);
      this.calendarDays.push({
        date,
        isCurrentMonth: true,
        events: this.getEventsForDate(date)
      });
    }
    
    // Next month days
    const remainingDays = 42 - this.calendarDays.length;
    for (let i = 1; i <= remainingDays; i++) {
      const date = new Date(year, month + 1, i);
      this.calendarDays.push({
        date,
        isCurrentMonth: false,
        events: this.getEventsForDate(date)
      });
    }
  }

  getEventsForDate(date: Date): CalendarEvent[] {
    return this.events.filter(event => 
      event.date.toDateString() === date.toDateString()
    );
  }

  getDayClasses(day: { date: Date; isCurrentMonth: boolean }): string {
    const baseClasses = 'bg-white min-h-[100px] cursor-pointer hover:bg-gray-50 transition-colors';
    const opacityClasses = day.isCurrentMonth ? '' : 'opacity-50';
    return `${baseClasses} ${opacityClasses}`;
  }

  getDateClasses(day: { date: Date; isCurrentMonth: boolean }): string {
    const baseClasses = 'inline-flex h-6 w-6 items-center justify-center text-sm';
    const today = new Date().toDateString() === day.date.toDateString();
    const todayClasses = today ? 'bg-primary-600 text-white rounded-full font-semibold' : 'text-gray-900';
    
    return `${baseClasses} ${todayClasses}`;
  }

  getEventClasses(event: CalendarEvent): string {
    const baseClasses = 'px-2 py-1 rounded text-left cursor-pointer hover:opacity-80 transition-opacity';
    const statusClasses = {
      pending: 'bg-warning-100 text-warning-800',
      approved: 'bg-blue-100 text-blue-800',
      published: 'bg-success-100 text-success-800',
      failed: 'bg-danger-100 text-danger-800'
    };
    return `${baseClasses} ${statusClasses[event.status || 'pending']}`;
  }

  selectDay(day: { date: Date }): void {
    this.dayClick.emit(day.date);
  }

  previousMonth(): void {
    this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() - 1);
    this.generateCalendar();
  }

  nextMonth(): void {
    this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1);
    this.generateCalendar();
  }

  today(): void {
    this.currentDate = new Date();
    this.generateCalendar();
  }
}
```

**Usage:**
```typescript
export class ContentCalendarComponent implements OnInit {
  events: CalendarEvent[] = [
    {
      id: '1',
      date: new Date(2025, 11, 25),
      title: 'Blog: AI Trends 2025',
      type: 'blog',
      status: 'approved'
    },
    {
      id: '2',
      date: new Date(2025, 11, 25),
      title: 'LinkedIn Post',
      type: 'social',
      status: 'published'
    },
    {
      id: '3',
      date: new Date(2025, 11, 28),
      title: 'Instagram Story',
      type: 'social',
      status: 'pending'
    }
  ];

  onDayClick(date: Date): void {
    console.log('Day clicked:', date);
  }

  onEventClick(event: CalendarEvent): void {
    console.log('Event clicked:', event);
    // Open event detail modal
  }
}
```

```html
<app-calendar
  [events]="events"
  (dayClick)="onDayClick($event)"
  (eventClick)="onEventClick($event)"
></app-calendar>
```

Pokračuji se zbývajícími feature components v další části...