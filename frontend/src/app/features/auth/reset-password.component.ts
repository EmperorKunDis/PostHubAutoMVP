import { ChangeDetectionStrategy, Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

interface ResetPasswordForm {
  password: string;
  confirmPassword: string;
}

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen flex items-center justify-center p-8 bg-secondary-900">
      <div class="w-full max-w-md">
        @if (tokenValid()) {
          <div class="mb-8 text-center">
            <div
              class="w-16 h-16 bg-primary-600/20 rounded-2xl flex items-center justify-center mx-auto mb-6"
            >
              <svg class="w-8 h-8 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
            <h1 class="text-3xl font-bold text-white mb-2">Nove heslo</h1>
            <p class="text-secondary-400">
              Zadejte sve nove heslo
            </p>
          </div>

          @if (!success()) {
            <form (ngSubmit)="onSubmit()" class="space-y-6">
              @if (error()) {
                <div class="p-4 bg-danger-500/10 border border-danger-500/30 rounded-lg">
                  <p class="text-danger-400 text-sm">{{ error() }}</p>
                </div>
              }

              <div>
                <label for="resetPassword" class="block text-secondary-400 text-sm mb-2">Nove heslo</label>
                <input
                  type="password"
                  [ngModel]="form().password"
                  (ngModelChange)="updateForm('password', $event)"
                  name="password"
                  id="resetPassword"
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
                <label for="resetConfirmPassword" class="block text-secondary-400 text-sm mb-2">Potvrdit heslo</label>
                <input
                  type="password"
                  [ngModel]="form().confirmPassword"
                  (ngModelChange)="updateForm('confirmPassword', $event)"
                  name="confirmPassword"
                  id="resetConfirmPassword"
                  placeholder="Zopakujte heslo"
                  class="input-base bg-secondary-800 border-secondary-700 text-white placeholder-secondary-500"
                  [class.border-danger-500]="fieldErrors()['confirmPassword']"
                  (blur)="validateField('confirmPassword')"
                />
                @if (fieldErrors()['confirmPassword']) {
                  <p class="mt-1 text-sm text-danger-500">{{ fieldErrors()['confirmPassword'] }}</p>
                }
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
                  Ukladam...
                } @else {
                  Ulozit nove heslo
                }
              </button>
            </form>
          } @else {
            <div class="text-center">
              <div
                class="w-16 h-16 bg-success-600/20 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <svg class="w-8 h-8 text-success-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h2 class="text-xl font-semibold text-white mb-2">Heslo zmeneno</h2>
              <p class="text-secondary-400 mb-6">
                Vase heslo bylo uspesne zmeneno. Nyni se muzete prihlasit.
              </p>
              <a
                routerLink="/auth/login"
                class="inline-block px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
              >
                Prejit na prihlaseni
              </a>
            </div>
          }
        } @else {
          <div class="text-center">
            <div
              class="w-16 h-16 bg-danger-600/20 rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <svg class="w-8 h-8 text-danger-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <h2 class="text-xl font-semibold text-white mb-2">Neplatny odkaz</h2>
            <p class="text-secondary-400 mb-6">
              Odkaz pro obnoveni hesla je neplatny nebo vyprsel.
            </p>
            <a
              routerLink="/auth/forgot-password"
              class="inline-block px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
            >
              Pozadat o novy odkaz
            </a>
          </div>
        }
      </div>
    </div>
  `,
})
export class ResetPasswordComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  form = signal<ResetPasswordForm>({
    password: '',
    confirmPassword: '',
  });

  fieldErrors = signal<Record<string, string>>({});
  tokenValid = signal(true);
  loading = signal(false);
  error = signal<string | null>(null);
  success = signal(false);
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

  ngOnInit(): void {
    const token = this.route.snapshot.queryParams['token'];
    if (!token) {
      this.tokenValid.set(false);
    }
  }

  updateForm<K extends keyof ResetPasswordForm>(field: K, value: ResetPasswordForm[K]): void {
    this.form.update((f) => ({ ...f, [field]: value }));
    // Clear field error on change
    if (this.fieldErrors()[field]) {
      this.fieldErrors.update((e) => {
        const { [field]: _, ...rest } = e;
        return rest;
      });
    }
  }

  validateField(field: keyof ResetPasswordForm): void {
    const f = this.form();
    const errors: Record<string, string> = {};

    if (field === 'password') {
      if (!f.password) {
        errors['password'] = 'Heslo je povinne';
      } else if (f.password.length < 8) {
        errors['password'] = 'Heslo musi mit minimalne 8 znaku';
      }
    }

    if (field === 'confirmPassword') {
      if (!f.confirmPassword) {
        errors['confirmPassword'] = 'Potvrzeni hesla je povinne';
      } else if (f.password !== f.confirmPassword) {
        errors['confirmPassword'] = 'Hesla se neshoduji';
      }
    }

    this.fieldErrors.update((e) => ({ ...e, ...errors }));
  }

  validate(): boolean {
    const f = this.form();
    const errors: Record<string, string> = {};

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
      if (!f.password || !f.confirmPassword) {
        this.error.set('Vyplnte prosim vsechna pole');
      } else if (f.password !== f.confirmPassword) {
        this.error.set('Hesla se neshoduji');
      } else if (f.password.length < 8) {
        this.error.set('Heslo musi mit minimalne 8 znaku');
      }
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    try {
      // API call would go here
      await new Promise((resolve) => setTimeout(resolve, 1500));
      this.success.set(true);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Zmena hesla selhala';
      this.error.set(message);
    } finally {
      this.loading.set(false);
    }
  }
}
