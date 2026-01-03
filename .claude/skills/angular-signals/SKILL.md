# SKILL: Angular Signals Pattern

## Overview

PostHub frontend používá Angular 19+ s Signals API pro reaktivní state management.

---

## Pravidla

1. **VŽDY** standalone components
2. **VŽDY** Signals pro state
3. **VŽDY** Signal Store (@ngrx/signals) pro sdílený state
4. **VŽDY** `changeDetection: ChangeDetectionStrategy.OnPush`
5. **NIKDY** klasické services s BehaviorSubject
6. **NIKDY** Angular Material - používej Tailwind CSS

---

## Signal Store

```typescript
// stores/company.store.ts

import { signalStore, withState, withComputed, withMethods, patchState } from '@ngrx/signals';
import { computed, inject } from '@angular/core';
import { CompanyService } from '../services/company.service';
import { Company, CompanyStatus } from '../models/company.model';

interface CompanyState {
  companies: Company[];
  currentCompanyId: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: CompanyState = {
  companies: [],
  currentCompanyId: null,
  loading: false,
  error: null,
};

export const CompanyStore = signalStore(
  { providedIn: 'root' },
  
  // State
  withState(initialState),
  
  // Computed (derived state)
  withComputed(({ companies, currentCompanyId }) => ({
    currentCompany: computed(() => 
      companies().find(c => c.id === currentCompanyId()) ?? null
    ),
    
    activeCompanies: computed(() =>
      companies().filter(c => c.status === 'active')
    ),
    
    companyCount: computed(() => companies().length),
    
    canAddCompany: computed(() => {
      // TODO: Check against organization limit
      return companies().length < 3;
    }),
  })),
  
  // Methods (actions)
  withMethods((store, companyService = inject(CompanyService)) => ({
    
    async loadCompanies() {
      patchState(store, { loading: true, error: null });
      
      try {
        const companies = await companyService.getCompanies();
        patchState(store, { companies, loading: false });
        
        // Auto-select first if none selected
        if (!store.currentCompanyId() && companies.length > 0) {
          patchState(store, { currentCompanyId: companies[0].id });
        }
      } catch (error) {
        patchState(store, { 
          error: 'Failed to load companies', 
          loading: false 
        });
      }
    },
    
    setCurrentCompany(companyId: string) {
      patchState(store, { currentCompanyId: companyId });
      localStorage.setItem('currentCompanyId', companyId);
    },
    
    async createCompany(data: CreateCompanyRequest) {
      patchState(store, { loading: true });
      
      try {
        const company = await companyService.createCompany(data);
        patchState(store, {
          companies: [...store.companies(), company],
          currentCompanyId: company.id,
          loading: false,
        });
        return company;
      } catch (error) {
        patchState(store, { 
          error: 'Failed to create company', 
          loading: false 
        });
        throw error;
      }
    },
    
    async updateCompany(companyId: string, data: Partial<Company>) {
      try {
        const updated = await companyService.updateCompany(companyId, data);
        patchState(store, {
          companies: store.companies().map(c => 
            c.id === companyId ? updated : c
          ),
        });
        return updated;
      } catch (error) {
        patchState(store, { error: 'Failed to update company' });
        throw error;
      }
    },
    
    clearError() {
      patchState(store, { error: null });
    },
  }))
);
```

---

## Component se Signals

```typescript
// components/company-list/company-list.component.ts

import { Component, inject, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CompanyStore } from '../../stores/company.store';
import { CompanyCardComponent } from '../company-card/company-card.component';

@Component({
  selector: 'app-company-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterLink, CompanyCardComponent],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold">Companies</h1>
          <p class="text-slate-400">{{ companyCount() }} companies</p>
        </div>
        
        @if (canAddCompany()) {
          <button 
            routerLink="/companies/new"
            class="btn btn-primary">
            Add Company
          </button>
        }
      </div>
      
      <!-- Loading -->
      @if (loading()) {
        <div class="flex justify-center py-12">
          <app-spinner />
        </div>
      }
      
      <!-- Error -->
      @if (error()) {
        <div class="bg-red-500/10 border border-red-500 rounded-lg p-4">
          {{ error() }}
        </div>
      }
      
      <!-- List -->
      @if (!loading()) {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          @for (company of companies(); track company.id) {
            <app-company-card 
              [company]="company"
              [isActive]="company.id === currentCompanyId()"
              (select)="selectCompany($event)" />
          } @empty {
            <div class="col-span-full text-center py-12 text-slate-400">
              No companies yet. Create your first one!
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class CompanyListComponent {
  private store = inject(CompanyStore);
  
  // Expose signals to template
  companies = this.store.companies;
  loading = this.store.loading;
  error = this.store.error;
  currentCompanyId = computed(() => this.store.currentCompany()?.id);
  companyCount = this.store.companyCount;
  canAddCompany = this.store.canAddCompany;
  
  constructor() {
    // Load on init
    this.store.loadCompanies();
  }
  
  selectCompany(company: Company) {
    this.store.setCurrentCompany(company.id);
  }
}
```

---

## Input/Output se Signals (Angular 19+)

```typescript
// components/company-card/company-card.component.ts

import { Component, input, output, computed, ChangeDetectionStrategy } from '@angular/core';
import { Company } from '../../models/company.model';

@Component({
  selector: 'app-company-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div 
      class="p-4 rounded-lg border cursor-pointer transition-all"
      [class.border-indigo-500]="isActive()"
      [class.border-slate-700]="!isActive()"
      [class.bg-indigo-500/10]="isActive()"
      (click)="onSelect()">
      
      <div class="flex items-center gap-3">
        <div 
          class="w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold"
          [style.background]="avatarGradient()">
          {{ initials() }}
        </div>
        
        <div>
          <h3 class="font-medium">{{ company().name }}</h3>
          <p class="text-sm text-slate-400">{{ company().industry }}</p>
        </div>
      </div>
      
      <div class="mt-3 flex items-center gap-2">
        <span 
          class="px-2 py-0.5 rounded text-xs"
          [class]="statusClass()">
          {{ company().status }}
        </span>
      </div>
    </div>
  `,
})
export class CompanyCardComponent {
  // Input signals (Angular 19+)
  company = input.required<Company>();
  isActive = input<boolean>(false);
  
  // Output
  select = output<Company>();
  
  // Computed
  initials = computed(() => {
    const name = this.company().name;
    return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  });
  
  avatarGradient = computed(() => {
    const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b'];
    const index = this.company().name.charCodeAt(0) % colors.length;
    return `linear-gradient(135deg, ${colors[index]}, ${colors[(index + 1) % colors.length]})`;
  });
  
  statusClass = computed(() => {
    const status = this.company().status;
    return {
      'active': 'bg-green-500/20 text-green-300',
      'onboarding': 'bg-yellow-500/20 text-yellow-300',
      'paused': 'bg-slate-500/20 text-slate-300',
    }[status] || 'bg-slate-500/20 text-slate-300';
  });
  
  onSelect() {
    this.select.emit(this.company());
  }
}
```

---

## Effect pro side effects

```typescript
import { effect, inject, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';

@Component({...})
export class SomeComponent {
  private store = inject(CompanyStore);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  
  constructor() {
    // React to store changes
    effect(() => {
      const company = this.store.currentCompany();
      if (company) {
        console.log('Current company changed:', company.name);
      }
    });
    
    // Redirect on error
    effect(() => {
      if (this.store.error()) {
        // Show toast, redirect, etc.
      }
    });
  }
}
```

---

## Memory Leak Prevention (Angular 19+)

```typescript
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef, inject } from '@angular/core';

@Component({...})
export class SomeComponent {
  private destroyRef = inject(DestroyRef);
  
  constructor() {
    // Automatický unsubscribe při destrukci komponenty
    someObservable$.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(data => {
      // Handle data
    });
  }
}
```

---

## ❌ Anti-patterns

```typescript
// ❌ BehaviorSubject místo Signals
@Injectable()
export class CompanyService {
  private companiesSubject = new BehaviorSubject<Company[]>([]);
  companies$ = this.companiesSubject.asObservable();
}

// ❌ subscribe v componentě bez cleanup
ngOnInit() {
  this.store.companies$.subscribe(companies => {
    this.companies = companies;  // ❌ Manuální assignment + memory leak
  });
}

// ❌ NgModule místo standalone
@NgModule({
  declarations: [CompanyListComponent],  // ❌ Ne v deklaraci
  imports: [CommonModule],
})
export class CompaniesModule {}

// ❌ @Input/@Output decorator místo signals (Angular 19+)
@Input() company: Company;  // ❌ Použij input()
@Output() select = new EventEmitter();  // ❌ Použij output()

// ❌ Chybí OnPush
@Component({
  // ❌ CHYBÍ: changeDetection: ChangeDetectionStrategy.OnPush
})
export class SomeComponent {}

// ❌ Angular Material
import { MatButtonModule } from '@angular/material/button';  // ❌ Použij Tailwind
```

---

## ✅ Checklist pro nové komponenty

- [ ] `standalone: true`
- [ ] `changeDetection: ChangeDetectionStrategy.OnPush`
- [ ] Signals pro inputs: `input()`, `input.required()`
- [ ] Signals pro outputs: `output()`
- [ ] Signal Store pro shared state
- [ ] `takeUntilDestroyed()` pro Observable subscriptions
- [ ] Tailwind CSS pro styling (žádný Angular Material)
- [ ] Type hints - žádný `any`
