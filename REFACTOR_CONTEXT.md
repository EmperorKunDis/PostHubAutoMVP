# PostHub Frontend Refactoring Context

## Angular 19 Requirements

### Component Pattern (REQUIRED)
```typescript
@Component({
  selector: 'app-example',
  standalone: true,  // REQUIRED
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,  // REQUIRED
  template: `...`
})
export class ExampleComponent {
  // Signal inputs (NOT @Input decorator)
  title = input<string>('');
  required = input.required<string>();

  // Signal outputs (NOT @Output EventEmitter)
  clicked = output<void>();
  valueChange = output<string>();

  // Inject services (NOT constructor injection)
  private store = inject(ExampleStore);
  private router = inject(Router);

  // Local state with signals
  isLoading = signal(false);
  items = signal<Item[]>([]);

  // Computed values
  itemCount = computed(() => this.items().length);
  displayTitle = computed(() => this.title() || 'Default');

  // Cleanup for subscriptions
  private destroyRef = inject(DestroyRef);
}
```

### Control Flow (REQUIRED)
```html
<!-- Use @if instead of *ngIf -->
@if (isLoading()) {
  <app-spinner />
} @else if (error()) {
  <app-alert variant="danger">{{ error() }}</app-alert>
} @else {
  <div>Content here</div>
}

<!-- Use @for instead of *ngFor -->
@for (item of items(); track item.id) {
  <app-item-card [item]="item" />
} @empty {
  <app-empty-state title="No items" />
}

<!-- Use @switch instead of ngSwitch -->
@switch (status()) {
  @case ('pending') { <app-badge variant="warning">Pending</app-badge> }
  @case ('approved') { <app-badge variant="success">Approved</app-badge> }
  @default { <app-badge>Unknown</app-badge> }
}
```

## Tailwind CSS Classes

### Base Component Classes
```css
/* Buttons */
.btn-base {
  @apply inline-flex items-center justify-center px-4 py-2 border font-medium rounded-lg
         transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2
         disabled:opacity-50 disabled:cursor-not-allowed;
}

/* Inputs */
.input-base {
  @apply block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm
         transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500
         focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed;
}

/* Cards */
.card-base {
  @apply bg-white rounded-xl shadow-soft border border-gray-100;
}

/* Badges */
.badge-base {
  @apply inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium;
}
```

### Button Variants
```html
<!-- Primary -->
<button class="btn-base bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500">

<!-- Secondary -->
<button class="btn-base bg-secondary-600 text-white hover:bg-secondary-700 focus:ring-secondary-500">

<!-- Success -->
<button class="btn-base bg-success-600 text-white hover:bg-success-700 focus:ring-success-500">

<!-- Danger -->
<button class="btn-base bg-danger-600 text-white hover:bg-danger-700 focus:ring-danger-500">

<!-- Ghost -->
<button class="btn-base bg-transparent text-gray-700 hover:bg-gray-100 focus:ring-gray-500">

<!-- Outline -->
<button class="btn-base bg-transparent text-primary-600 border-primary-600 hover:bg-primary-50">
```

### Color Palette
- **Primary**: primary-50 to primary-900 (blue)
- **Secondary**: secondary-50 to secondary-900 (purple)
- **Success**: success-50 to success-900 (green)
- **Warning**: warning-50 to warning-900 (yellow/amber)
- **Danger**: danger-50 to danger-900 (red)
- **Gray**: gray-50 to gray-900

## NgRx Signal Store Pattern

```typescript
import { signalStore, withState, withComputed, withMethods, patchState } from '@ngrx/signals';
import { inject, computed } from '@angular/core';
import { firstValueFrom } from 'rxjs';

interface ExampleState {
  items: Item[];
  loading: boolean;
  error: string | null;
}

const initialState: ExampleState = {
  items: [],
  loading: false,
  error: null
};

export const ExampleStore = signalStore(
  { providedIn: 'root' },

  withState<ExampleState>(initialState),

  withComputed(({ items }) => ({
    itemCount: computed(() => items().length),
    hasItems: computed(() => items().length > 0)
  })),

  withMethods((store, service = inject(ExampleService)) => ({

    async loadItems() {
      patchState(store, { loading: true, error: null });
      try {
        const items = await firstValueFrom(service.getItems());
        patchState(store, { items, loading: false });
      } catch (e) {
        patchState(store, { loading: false, error: 'Failed to load items' });
      }
    },

    clearError() {
      patchState(store, { error: null });
    },

    reset() {
      patchState(store, initialState);
    }
  }))
);
```

## HTTP Service Pattern

```typescript
@Injectable({ providedIn: 'root' })
export class ExampleService {
  private http = inject(HttpClient);
  private apiUrl = inject(API_URL);

  getItems(): Observable<Item[]> {
    return this.http.get<ApiResponse<Item[]>>(
      `${this.apiUrl}/items/`,
      { withCredentials: true }  // REQUIRED for cookie auth
    ).pipe(
      map(response => response.data),
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    console.error('API Error:', error);
    return throwError(() => error);
  }
}
```

## Error Handling UI Patterns

### Loading State
```html
@if (store.loading()) {
  <div class="space-y-4">
    <app-skeleton shape="text" width="100%" />
    <app-skeleton shape="text" width="80%" />
    <app-skeleton shape="text" width="60%" />
  </div>
}
```

### Error State
```html
@if (store.error()) {
  <app-alert variant="danger" [dismissible]="true" (dismissed)="store.clearError()">
    <div class="flex items-center justify-between">
      <span>{{ store.error() }}</span>
      <button
        class="btn-base bg-danger-600 text-white text-sm px-3 py-1"
        (click)="store.loadItems()"
      >
        Retry
      </button>
    </div>
  </app-alert>
}
```

### Empty State
```html
@if (store.items().length === 0 && !store.loading()) {
  <div class="text-center py-12">
    <svg class="mx-auto h-12 w-12 text-gray-400">...</svg>
    <h3 class="mt-2 text-sm font-semibold text-gray-900">No items yet</h3>
    <p class="mt-1 text-sm text-gray-500">Get started by creating your first item.</p>
    <div class="mt-6">
      <button
        class="btn-base bg-primary-600 text-white hover:bg-primary-700"
        (click)="create()"
      >
        Create Item
      </button>
    </div>
  </div>
}
```

## Subscription Cleanup

```typescript
export class ExampleComponent {
  private destroyRef = inject(DestroyRef);

  ngOnInit() {
    // Use takeUntilDestroyed for automatic cleanup
    this.store.items$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(items => this.processItems(items));
  }
}
```

## Responsive Grid Patterns

```html
<!-- KPI Cards -->
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  <app-kpi-card />
  <app-kpi-card />
  <app-kpi-card />
  <app-kpi-card />
</div>

<!-- Content Cards -->
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  @for (item of items(); track item.id) {
    <app-item-card [item]="item" />
  }
</div>
```

## Form Validation Pattern

```typescript
export class FormComponent {
  form = signal({
    email: '',
    password: ''
  });

  errors = signal<Record<string, string>>({});

  validate(): boolean {
    const newErrors: Record<string, string> = {};

    if (!this.form().email) {
      newErrors['email'] = 'Email is required';
    } else if (!this.isValidEmail(this.form().email)) {
      newErrors['email'] = 'Invalid email format';
    }

    if (!this.form().password) {
      newErrors['password'] = 'Password is required';
    }

    this.errors.set(newErrors);
    return Object.keys(newErrors).length === 0;
  }
}
```

```html
<div class="space-y-4">
  <div>
    <label class="block text-sm font-medium text-gray-700">Email</label>
    <input
      type="email"
      class="input-base"
      [class.border-danger-500]="errors()['email']"
      [ngModel]="form().email"
      (ngModelChange)="updateForm('email', $event)"
    />
    @if (errors()['email']) {
      <p class="mt-1 text-sm text-danger-600">{{ errors()['email'] }}</p>
    }
  </div>
</div>
```
