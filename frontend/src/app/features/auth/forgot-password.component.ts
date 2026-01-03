import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen flex items-center justify-center p-8 bg-secondary-900">
      <div class="w-full max-w-md">
        <div class="mb-8 text-center">
          <div
            class="w-16 h-16 bg-primary-600/20 rounded-2xl flex items-center justify-center mx-auto mb-6"
          >
            <svg class="w-8 h-8 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
              />
            </svg>
          </div>
          <h1 class="text-3xl font-bold text-white mb-2">Zapomenute heslo</h1>
          <p class="text-secondary-400">
            Zadejte svuj email a posleme vam odkaz pro obnoveni hesla
          </p>
        </div>

        @if (!emailSent()) {
          <form (ngSubmit)="onSubmit()" class="space-y-6">
            @if (error()) {
              <div class="p-4 bg-danger-500/10 border border-danger-500/30 rounded-lg">
                <p class="text-danger-400 text-sm">{{ error() }}</p>
              </div>
            }

            <div>
              <label for="forgotEmail" class="block text-secondary-400 text-sm mb-2">Email</label>
              <input
                type="email"
                [ngModel]="email()"
                (ngModelChange)="updateEmail($event)"
                name="email"
                id="forgotEmail"
                placeholder="vas@email.cz"
                class="input-base bg-secondary-800 border-secondary-700 text-white placeholder-secondary-500"
                [class.border-danger-500]="fieldError()"
                (blur)="validateEmail()"
              />
              @if (fieldError()) {
                <p class="mt-1 text-sm text-danger-500">{{ fieldError() }}</p>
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
                Odesilam...
              } @else {
                Odeslat odkaz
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
            <h2 class="text-xl font-semibold text-white mb-2">Email odeslan</h2>
            <p class="text-secondary-400 mb-6">
              Zkontrolujte svou emailovou schranku a kliknete na odkaz pro obnoveni hesla.
            </p>
            <button
              (click)="resend()"
              [disabled]="resending()"
              class="text-primary-400 hover:text-primary-300 text-sm"
            >
              {{ resending() ? 'Odesilam...' : 'Neprisel email? Odeslat znovu' }}
            </button>
          </div>
        }

        <p class="mt-8 text-center text-secondary-400 text-sm">
          Vzpomneli jste si?
          <a
            routerLink="/auth/login"
            class="text-primary-400 hover:text-primary-300 font-medium"
          >
            Zpet na prihlaseni
          </a>
        </p>
      </div>
    </div>
  `,
})
export class ForgotPasswordComponent {
  private authService = inject(AuthService);

  email = signal('');
  fieldError = signal<string | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);
  emailSent = signal(false);
  resending = signal(false);

  updateEmail(value: string): void {
    this.email.set(value);
    if (this.fieldError()) {
      this.fieldError.set(null);
    }
  }

  validateEmail(): void {
    const emailValue = this.email();
    if (!emailValue) {
      this.fieldError.set('Email je povinny');
    } else if (!this.isValidEmail(emailValue)) {
      this.fieldError.set('Neplatny format emailu');
    } else {
      this.fieldError.set(null);
    }
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  async onSubmit(): Promise<void> {
    this.validateEmail();
    if (this.fieldError()) {
      this.error.set('Zadejte prosim platny email');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    try {
      // API call would go here
      await new Promise((resolve) => setTimeout(resolve, 1500));
      this.emailSent.set(true);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Odeslani selhalo';
      this.error.set(message);
    } finally {
      this.loading.set(false);
    }
  }

  async resend(): Promise<void> {
    this.resending.set(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
    } finally {
      this.resending.set(false);
    }
  }
}
