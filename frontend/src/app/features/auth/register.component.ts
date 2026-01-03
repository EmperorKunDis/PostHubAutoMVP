import { ChangeDetectionStrategy, Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthStore } from '../../core/stores/auth.store';

interface RegisterForm {
  firstName: string;
  lastName: string;
  email: string;
  organizationName: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-6">
      <h1 class="text-3xl font-bold text-white mb-2">Vytvorte ucet</h1>
      <p class="text-secondary-400">
        Zacnete s PostHub zdarma a automatizujte svuj marketing
      </p>
    </div>

    <form (ngSubmit)="onSubmit()" class="space-y-4">
      @if (error()) {
        <div class="p-4 bg-danger-500/10 border border-danger-500/30 rounded-lg">
          <p class="text-danger-400 text-sm">{{ error() }}</p>
        </div>
      }

      <div class="grid grid-cols-2 gap-4">
        <div>
          <label for="registerFirstName" class="block text-secondary-400 text-sm mb-2">Jmeno</label>
          <input
            type="text"
            [ngModel]="form().firstName"
            (ngModelChange)="updateForm('firstName', $event)"
            name="firstName"
            id="registerFirstName"
            autocomplete="given-name"
            placeholder="Jan"
            class="input-base bg-secondary-800 border-secondary-700 text-white placeholder-secondary-500"
            [class.border-danger-500]="fieldErrors()['firstName']"
            (blur)="validateField('firstName')"
          />
          @if (fieldErrors()['firstName']) {
            <p class="mt-1 text-sm text-danger-500">{{ fieldErrors()['firstName'] }}</p>
          }
        </div>
        <div>
          <label for="registerLastName" class="block text-secondary-400 text-sm mb-2">Prijmeni</label>
          <input
            type="text"
            [ngModel]="form().lastName"
            (ngModelChange)="updateForm('lastName', $event)"
            name="lastName"
            id="registerLastName"
            autocomplete="family-name"
            placeholder="Novak"
            class="input-base bg-secondary-800 border-secondary-700 text-white placeholder-secondary-500"
            [class.border-danger-500]="fieldErrors()['lastName']"
            (blur)="validateField('lastName')"
          />
          @if (fieldErrors()['lastName']) {
            <p class="mt-1 text-sm text-danger-500">{{ fieldErrors()['lastName'] }}</p>
          }
        </div>
      </div>

      <div>
        <label for="registerEmail" class="block text-secondary-400 text-sm mb-2">Email</label>
        <input
          type="email"
          [ngModel]="form().email"
          (ngModelChange)="updateForm('email', $event)"
          name="email"
          id="registerEmail"
          autocomplete="email"
          placeholder="jan.novak@firma.cz"
          class="input-base bg-secondary-800 border-secondary-700 text-white placeholder-secondary-500"
          [class.border-danger-500]="fieldErrors()['email']"
          (blur)="validateField('email')"
        />
        @if (fieldErrors()['email']) {
          <p class="mt-1 text-sm text-danger-500">{{ fieldErrors()['email'] }}</p>
        }
      </div>

      <div>
        <label for="registerOrgName" class="block text-secondary-400 text-sm mb-2">Nazev organizace</label>
        <input
          type="text"
          [ngModel]="form().organizationName"
          (ngModelChange)="updateForm('organizationName', $event)"
          name="organizationName"
          id="registerOrgName"
          autocomplete="organization"
          placeholder="Vase firma s.r.o."
          class="input-base bg-secondary-800 border-secondary-700 text-white placeholder-secondary-500"
          [class.border-danger-500]="fieldErrors()['organizationName']"
          (blur)="validateField('organizationName')"
        />
        @if (fieldErrors()['organizationName']) {
          <p class="mt-1 text-sm text-danger-500">{{ fieldErrors()['organizationName'] }}</p>
        }
      </div>

      <div>
        <label for="registerPassword" class="block text-secondary-400 text-sm mb-2">Heslo</label>
        <input
          type="password"
          [ngModel]="form().password"
          (ngModelChange)="updateForm('password', $event)"
          name="password"
          id="registerPassword"
          autocomplete="new-password"
          placeholder="Minimalne 8 znaku"
          class="input-base bg-secondary-800 border-secondary-700 text-white placeholder-secondary-500"
          [class.border-danger-500]="fieldErrors()['password']"
          (blur)="validateField('password')"
        />
        @if (fieldErrors()['password']) {
          <p class="mt-1 text-sm text-danger-500">{{ fieldErrors()['password'] }}</p>
        }
        <div class="mt-2 flex gap-1">
          @for (i of passwordStrengthBars; track $index) {
            <div
              class="h-1 flex-1 rounded-full transition-colors"
              [ngClass]="$index < passwordStrength() ? passwordStrengthColor() : 'bg-secondary-700'"
            ></div>
          }
        </div>
      </div>

      <div>
        <label for="registerConfirmPassword" class="block text-secondary-400 text-sm mb-2">Potvrdit heslo</label>
        <input
          type="password"
          [ngModel]="form().confirmPassword"
          (ngModelChange)="updateForm('confirmPassword', $event)"
          name="confirmPassword"
          id="registerConfirmPassword"
          autocomplete="new-password"
          placeholder="Zopakujte heslo"
          class="input-base bg-secondary-800 border-secondary-700 text-white placeholder-secondary-500"
          [class.border-danger-500]="fieldErrors()['confirmPassword']"
          (blur)="validateField('confirmPassword')"
        />
        @if (fieldErrors()['confirmPassword']) {
          <p class="mt-1 text-sm text-danger-500">{{ fieldErrors()['confirmPassword'] }}</p>
        }
      </div>

      <div class="flex items-start">
        <input
          type="checkbox"
          [ngModel]="form().acceptTerms"
          (ngModelChange)="updateForm('acceptTerms', $event)"
          name="acceptTerms"
          id="acceptTerms"
          class="w-4 h-4 mt-0.5 rounded bg-secondary-700 border-secondary-600 text-primary-600 focus:ring-primary-500"
        />
        <label for="acceptTerms" class="ml-2 text-secondary-400 text-sm">
          Souhlasim s
          <a href="#" class="text-primary-400 hover:text-primary-300">obchodnimi podminkami</a>
          a
          <a href="#" class="text-primary-400 hover:text-primary-300">zasadami ochrany osobnich udaju</a>
        </label>
      </div>
      @if (fieldErrors()['acceptTerms']) {
        <p class="text-sm text-danger-500">{{ fieldErrors()['acceptTerms'] }}</p>
      }

      <button
        type="submit"
        [disabled]="loading() || !form().acceptTerms"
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
          Vytvarim ucet...
        } @else {
          Vytvorit ucet
        }
      </button>
    </form>

    <div class="mt-6">
      <div class="relative">
        <div class="absolute inset-0 flex items-center">
          <div class="w-full border-t border-secondary-700"></div>
        </div>
        <div class="relative flex justify-center text-sm">
          <span class="px-4 bg-secondary-900 text-secondary-400">nebo</span>
        </div>
      </div>

      <div class="mt-6">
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

    <p class="mt-6 text-center text-secondary-400 text-sm">
      Jiz mate ucet?
      <a
        routerLink="/auth/login"
        class="text-primary-400 hover:text-primary-300 font-medium"
      >
        Prihlaste se
      </a>
    </p>
  `,
})
export class RegisterComponent {
  private authStore = inject(AuthStore);
  private router = inject(Router);

  form = signal<RegisterForm>({
    firstName: '',
    lastName: '',
    email: '',
    organizationName: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });

  fieldErrors = signal<Record<string, string>>({});
  loading = signal(false);
  error = signal<string | null>(null);
  passwordStrengthBars = [1, 2, 3, 4];

  passwordStrength = computed(() => {
    const password = this.form().password;
    if (!password) return 0;
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z\d]/.test(password)) strength++;
    return strength;
  });

  passwordStrengthColor = computed(() => {
    const strength = this.passwordStrength();
    if (strength <= 1) return 'bg-danger-500';
    if (strength === 2) return 'bg-warning-500';
    if (strength === 3) return 'bg-primary-500';
    return 'bg-success-500';
  });

  updateForm<K extends keyof RegisterForm>(field: K, value: RegisterForm[K]): void {
    this.form.update((f) => ({ ...f, [field]: value }));
    // Clear field error on change
    if (this.fieldErrors()[field]) {
      this.fieldErrors.update((e) => {
        const { [field]: _, ...rest } = e;
        return rest;
      });
    }
  }

  validateField(field: keyof RegisterForm): void {
    const f = this.form();
    const errors: Record<string, string> = {};

    switch (field) {
      case 'firstName':
        if (!f.firstName) errors['firstName'] = 'Jmeno je povinne';
        break;
      case 'lastName':
        if (!f.lastName) errors['lastName'] = 'Prijmeni je povinne';
        break;
      case 'email':
        if (!f.email) {
          errors['email'] = 'Email je povinny';
        } else if (!this.isValidEmail(f.email)) {
          errors['email'] = 'Neplatny format emailu';
        }
        break;
      case 'organizationName':
        if (!f.organizationName) errors['organizationName'] = 'Nazev organizace je povinny';
        break;
      case 'password':
        if (!f.password) {
          errors['password'] = 'Heslo je povinne';
        } else if (f.password.length < 8) {
          errors['password'] = 'Heslo musi mit minimalne 8 znaku';
        }
        break;
      case 'confirmPassword':
        if (!f.confirmPassword) {
          errors['confirmPassword'] = 'Potvrzeni hesla je povinne';
        } else if (f.password !== f.confirmPassword) {
          errors['confirmPassword'] = 'Hesla se neshoduji';
        }
        break;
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

    if (!f.firstName) errors['firstName'] = 'Jmeno je povinne';
    if (!f.lastName) errors['lastName'] = 'Prijmeni je povinne';
    if (!f.email) {
      errors['email'] = 'Email je povinny';
    } else if (!this.isValidEmail(f.email)) {
      errors['email'] = 'Neplatny format emailu';
    }
    if (!f.organizationName) errors['organizationName'] = 'Nazev organizace je povinny';
    if (!f.password) {
      errors['password'] = 'Heslo je povinne';
    } else if (f.password.length < 8) {
      errors['password'] = 'Heslo musi mit minimalne 8 znaku';
    }
    if (!f.confirmPassword) {
      errors['confirmPassword'] = 'Potvrzeni hesla je povinne';
    } else if (f.password !== f.confirmPassword) {
      errors['confirmPassword'] = 'Hesla se neshoduji';
    }
    if (!f.acceptTerms) {
      errors['acceptTerms'] = 'Musite souhlasit s obchodnimi podminkami';
    }

    this.fieldErrors.set(errors);
    return Object.keys(errors).length === 0;
  }

  // Keep these for backward compatibility with tests
  getPasswordStrength(): number {
    return this.passwordStrength();
  }

  getPasswordStrengthColor(): string {
    return this.passwordStrengthColor();
  }

  async onSubmit(): Promise<void> {
    if (!this.validate()) {
      const f = this.form();
      if (!f.firstName || !f.lastName || !f.email || !f.password) {
        this.error.set('Vyplnte prosim vsechna pole');
      } else if (f.password !== f.confirmPassword) {
        this.error.set('Hesla se neshoduji');
      } else if (f.password.length < 8) {
        this.error.set('Heslo musi mit minimalne 8 znaku');
      } else if (!f.acceptTerms) {
        this.error.set('Musite souhlasit s obchodnimi podminkami');
      }
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    try {
      const f = this.form();
      await this.authStore.register({
        email: f.email,
        password: f.password,
        firstName: f.firstName,
        lastName: f.lastName,
        organizationName: f.organizationName,
      });
      this.router.navigate(['/onboarding']);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Registrace selhala';
      this.error.set(message);
    } finally {
      this.loading.set(false);
    }
  }
}
