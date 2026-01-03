# Angular Feature Command

Vytvoří Angular feature module podle PostHub konvencí.

## Použití
```
/project:angular-feature <feature_name>
```

## Příklad
```bash
/project:angular-feature companies
```

## Co vytvoří

```
frontend/src/app/features/{feature}/
├── {feature}.routes.ts
├── components/
│   ├── {feature}-list/
│   │   ├── {feature}-list.component.ts
│   │   └── {feature}-list.component.spec.ts
│   ├── {feature}-detail/
│   │   └── {feature}-detail.component.ts
│   └── {feature}-form/
│       └── {feature}-form.component.ts
├── services/
│   └── {feature}.service.ts
└── models/
    └── {feature}.model.ts
```

## Generované soubory

### routes.ts
```typescript
import { Routes } from '@angular/router';
import { authGuard } from '@core/auth/auth.guard';

export const COMPANIES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/company-list/company-list.component')
      .then(m => m.CompanyListComponent),
    canActivate: [authGuard],
  },
  {
    path: ':id',
    loadComponent: () => import('./components/company-detail/company-detail.component')
      .then(m => m.CompanyDetailComponent),
    canActivate: [authGuard],
  },
];
```

### component.ts (Standalone)
```typescript
@Component({
  selector: 'app-company-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="space-y-4">
      @for (company of companies(); track company.id) {
        <app-company-card [company]="company" />
      }
    </div>
  `,
})
export class CompanyListComponent {
  private store = inject(CompanyStore);
  
  companies = this.store.companies;
  loading = this.store.loading;
  
  constructor() {
    this.store.loadCompanies();
  }
}
```

### service.ts
```typescript
@Injectable({ providedIn: 'root' })
export class CompanyService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;
  
  getCompanies(): Observable<Company[]> {
    return this.http.get<ApiResponse<Company[]>>(`${this.apiUrl}/companies/`)
      .pipe(map(res => res.data));
  }
  
  createCompany(data: CreateCompanyRequest): Observable<Company> {
    return this.http.post<ApiResponse<Company>>(`${this.apiUrl}/companies/`, data)
      .pipe(map(res => res.data));
  }
}
```

### model.ts
```typescript
export interface Company {
  id: string;
  name: string;
  website?: string;
  industry?: string;
  status: CompanyStatus;
  createdAt: string;
  updatedAt: string;
}

export type CompanyStatus = 'onboarding' | 'active' | 'paused';

export interface CreateCompanyRequest {
  name: string;
  website?: string;
}
```

## Pravidla

1. **VŽDY** standalone components
2. **VŽDY** Signals pro state
3. **VŽDY** lazy loading routes
4. **VŽDY** Tailwind pro styling
