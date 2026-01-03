import { ChangeDetectionStrategy, Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthStore } from '../../core/stores/auth.store';

interface LoginForm {
  email: string;
  password: string;
  rememberMe: boolean;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-white mb-2">Vitejte zpet</h1>
      <p class="text-secondary-400">
        Prihlaste se do sveho PostHub uctu
      </p>
    </div>

    <form (ngSubmit)="onSubmit()" class="space-y-6">
      @if (error()) {
        <div class="p-4 bg-danger-500/10 border border-danger-500/30 rounded-lg">
          <p class="text-danger-400 text-sm">{{ error() }}</p>
        </div>
      }

      <div>
        <label for="loginEmail" class="block text-secondary-400 text-sm mb-2">Email</label>
        <input
          type="email"
          [ngModel]="form().email"
          (ngModelChange)="updateForm('email', $event)"
          name="email"
          id="loginEmail"
          placeholder="vas@email.cz"
          class="input-base bg-secondary-800 border-secondary-700 text-white placeholder-secondary-500"
          [class.border-danger-500]="fieldErrors()['email']"
          (blur)="validateField('email')"
        />
        @if (fieldErrors()['email']) {
          <p class="mt-1 text-sm text-danger-500">{{ fieldErrors()['email'] }}</p>
        }
      </div>

      <div>
        <div class="flex items-center justify-between mb-2">
          <label for="loginPassword" class="text-secondary-400 text-sm">Heslo</label>
          <a
            routerLink="/auth/forgot-password"
            class="text-primary-400 hover:text-primary-300 text-sm"
          >
            Zapomenute heslo?
          </a>
        </div>
        <input
          type="password"
          [ngModel]="form().password"
          (ngModelChange)="updateForm('password', $event)"
          name="password"
          id="loginPassword"
          placeholder="********"
          class="input-base bg-secondary-800 border-secondary-700 text-white placeholder-secondary-500"
          [class.border-danger-500]="fieldErrors()['password']"
          (blur)="validateField('password')"
        />
        @if (fieldErrors()['password']) {
          <p class="mt-1 text-sm text-danger-500">{{ fieldErrors()['password'] }}</p>
        }
      </div>

      <div class="flex items-center">
        <input
          type="checkbox"
          [ngModel]="form().rememberMe"
          (ngModelChange)="updateForm('rememberMe', $event)"
          name="rememberMe"
          id="rememberMe"
          class="w-4 h-4 rounded bg-secondary-700 border-secondary-600 text-primary-600 focus:ring-primary-500"
        />
        <label for="rememberMe" class="ml-2 text-secondary-400 text-sm">
          Zapamatovat si me
        </label>
      </div>

      <button
        type="submit"
        [disabled]="loading()"
        class="w-full py-3 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
      >
        @if (loading()) {
          <svg class="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
            <circle
              class="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              stroke-width="4"
            ></circle>
            <path
              class="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          Prihlasuji...
        } @else {
          Prihlasit se
        }
      </button>
    </form>

    <div class="mt-8">
      <div class="relative">
        <div class="absolute inset-0 flex items-center">
          <div class="w-full border-t border-secondary-700"></div>
        </div>
        <div class="relative flex justify-center text-sm">
          <span class="px-4 bg-secondary-900 text-secondary-400">nebo</span>
        </div>
      </div>

      <div class="mt-6 space-y-3">
        <button
          type="button"
          class="w-full py-3 bg-secondary-800 hover:bg-secondary-700 border border-secondary-700 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-3"
        >
          <svg class="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Pokracovat s Google
        </button>
      </div>
    </div>

    <p class="mt-8 text-center text-secondary-400 text-sm">
      Nemate ucet?
      <a
        routerLink="/auth/register"
        class="text-primary-400 hover:text-primary-300 font-medium"
      >
        Zaregistrujte se
      </a>
    </p>
  `,
})
export class LoginComponent {
  private authStore = inject(AuthStore);
  private router = inject(Router);

  form = signal<LoginForm>({
    email: '',
    password: '',
    rememberMe: false,
  });

  fieldErrors = signal<Record<string, string>>({});
  loading = signal(false);
  error = signal<string | null>(null);

  isFormValid = computed(() => {
    const f = this.form();
    return f.email.length > 0 && f.password.length > 0;
  });

  updateForm<K extends keyof LoginForm>(field: K, value: LoginForm[K]): void {
    this.form.update((f) => ({ ...f, [field]: value }));
    // Clear field error on change
    if (this.fieldErrors()[field]) {
      this.fieldErrors.update((e) => {
        const { [field]: _, ...rest } = e;
        return rest;
      });
    }
  }

  validateField(field: keyof LoginForm): void {
    const f = this.form();
    const errors: Record<string, string> = {};

    if (field === 'email') {
      if (!f.email) {
        errors['email'] = 'Email je povinny';
      } else if (!this.isValidEmail(f.email)) {
        errors['email'] = 'Neplatny format emailu';
      }
    }

    if (field === 'password') {
      if (!f.password) {
        errors['password'] = 'Heslo je povinne';
      }
    }

    this.fieldErrors.update((e) => ({ ...e, ...errors }));
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  validate(): boolean {
    const f = this.form();
    const errors: Record<string, string> = {};

    if (!f.email) {
      errors['email'] = 'Email je povinny';
    } else if (!this.isValidEmail(f.email)) {
      errors['email'] = 'Neplatny format emailu';
    }

    if (!f.password) {
      errors['password'] = 'Heslo je povinne';
    }

    this.fieldErrors.set(errors);
    return Object.keys(errors).length === 0;
  }

  async onSubmit(): Promise<void> {
    if (!this.validate()) {
      this.error.set('Vyplnte prosim vsechna pole');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    try {
      const f = this.form();
      await this.authStore.login({
        email: f.email,
        password: f.password,
      });
      this.router.navigate(['/app']);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Prihlaseni selhalo';
      this.error.set(message);
    } finally {
      this.loading.set(false);
    }
  }
}
