import { ChangeDetectionStrategy, Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthStore } from '../../../core/stores/auth.store';
import { PhToastService } from '../../../shared/components/ui/ph-toast/ph-toast.component';
import { PhAlertComponent } from '../../../shared/components/ui/ph-alert/ph-alert.component';
import { PhModalComponent } from '../../../shared/components/ui/ph-modal/ph-modal.component';

interface ProfileForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  language: string;
}

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

@Component({
  selector: 'app-profile-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, PhAlertComponent, PhModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Error Alert -->
      @if (error()) {
        <ph-alert type="error" [title]="'Chyba'">
          <div class="flex items-center justify-between">
            <span>{{ error() }}</span>
            <button
              type="button"
              class="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg transition-colors"
              (click)="retryLastAction()"
            >
              Zkusit znovu
            </button>
          </div>
        </ph-alert>
      }

      <!-- Profile Info -->
      <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
        <h2 class="text-lg font-semibold text-white mb-6">Osobni udaje</h2>

        <div class="flex flex-col sm:flex-row items-start gap-6 mb-6">
          <!-- Avatar Section -->
          <div class="relative">
            <div
              class="w-24 h-24 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center overflow-hidden"
            >
              @if (avatarPreview()) {
                <img
                  [src]="avatarPreview()"
                  [alt]="fullName()"
                  class="w-full h-full rounded-xl object-cover"
                />
              } @else if (authStore.user()?.avatarUrl) {
                <img
                  [src]="authStore.user()?.avatarUrl"
                  [alt]="fullName()"
                  class="w-full h-full rounded-xl object-cover"
                />
              } @else {
                <span class="text-white font-bold text-2xl">
                  {{ initials() }}
                </span>
              }
            </div>

            <!-- Upload Button -->
            <label
              class="absolute -bottom-2 -right-2 p-2 bg-primary-600 hover:bg-primary-700 rounded-lg text-white transition-colors cursor-pointer"
              [class.opacity-50]="uploadingAvatar()"
            >
              @if (uploadingAvatar()) {
                <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              } @else {
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                  />
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              }
              <input
                type="file"
                accept="image/*"
                class="hidden"
                (change)="onAvatarSelected($event)"
                [disabled]="uploadingAvatar()"
              />
            </label>
          </div>

          <div class="flex-1">
            <h3 class="text-white font-medium">{{ fullName() }}</h3>
            <p class="text-secondary-400 text-sm">{{ authStore.user()?.email }}</p>
            <p class="text-primary-400 text-sm capitalize mt-1">
              {{ roleLabel() }}
            </p>
            @if (avatarError()) {
              <p class="text-red-400 text-sm mt-2">{{ avatarError() }}</p>
            }
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label for="profileFirstName" class="block text-secondary-400 text-sm mb-2">Jmeno</label>
            <input
              type="text"
              [(ngModel)]="profileForm.firstName"
              id="profileFirstName"
              class="w-full px-4 py-3 bg-secondary-700 border border-secondary-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
              [class.border-red-500]="formErrors()['firstName']"
            />
            @if (formErrors()['firstName']) {
              <p class="mt-1 text-sm text-red-400">{{ formErrors()['firstName'] }}</p>
            }
          </div>
          <div>
            <label for="profileLastName" class="block text-secondary-400 text-sm mb-2">Prijmeni</label>
            <input
              type="text"
              [(ngModel)]="profileForm.lastName"
              id="profileLastName"
              class="w-full px-4 py-3 bg-secondary-700 border border-secondary-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
              [class.border-red-500]="formErrors()['lastName']"
            />
            @if (formErrors()['lastName']) {
              <p class="mt-1 text-sm text-red-400">{{ formErrors()['lastName'] }}</p>
            }
          </div>
          <div>
            <label for="profileEmail" class="block text-secondary-400 text-sm mb-2">Email</label>
            <input
              type="email"
              [(ngModel)]="profileForm.email"
              id="profileEmail"
              class="w-full px-4 py-3 bg-secondary-700 border border-secondary-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
              [class.border-red-500]="formErrors()['email']"
            />
            @if (formErrors()['email']) {
              <p class="mt-1 text-sm text-red-400">{{ formErrors()['email'] }}</p>
            }
          </div>
          <div>
            <label for="profilePhone" class="block text-secondary-400 text-sm mb-2">Telefon</label>
            <input
              type="tel"
              [(ngModel)]="profileForm.phone"
              id="profilePhone"
              placeholder="+420 123 456 789"
              class="w-full px-4 py-3 bg-secondary-700 border border-secondary-600 rounded-lg text-white placeholder-secondary-500 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
            />
          </div>
          <div class="md:col-span-2">
            <label for="profileLanguage" class="block text-secondary-400 text-sm mb-2">Jazyk</label>
            <select
              [(ngModel)]="profileForm.language"
              id="profileLanguage"
              class="w-full px-4 py-3 bg-secondary-700 border border-secondary-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
            >
              <option value="cs">Cestina</option>
              <option value="en">English</option>
              <option value="sk">Slovencina</option>
            </select>
          </div>
        </div>

        <div class="mt-6 flex justify-end">
          <button
            type="button"
            (click)="saveProfile()"
            [disabled]="saving()"
            class="px-6 py-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            @if (saving()) {
              <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Ukladam...</span>
            } @else {
              <span>Ulozit zmeny</span>
            }
          </button>
        </div>
      </div>

      <!-- Change Password -->
      <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
        <h2 class="text-lg font-semibold text-white mb-6">Zmena hesla</h2>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="md:col-span-2">
            <label for="currentPassword" class="block text-secondary-400 text-sm mb-2">Soucasne heslo</label>
            <input
              type="password"
              [(ngModel)]="passwordForm.currentPassword"
              id="currentPassword"
              class="w-full px-4 py-3 bg-secondary-700 border border-secondary-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
              [class.border-red-500]="passwordErrors()['currentPassword']"
            />
            @if (passwordErrors()['currentPassword']) {
              <p class="mt-1 text-sm text-red-400">{{ passwordErrors()['currentPassword'] }}</p>
            }
          </div>
          <div>
            <label for="newPassword" class="block text-secondary-400 text-sm mb-2">Nove heslo</label>
            <input
              type="password"
              [(ngModel)]="passwordForm.newPassword"
              id="newPassword"
              class="w-full px-4 py-3 bg-secondary-700 border border-secondary-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
              [class.border-red-500]="passwordErrors()['newPassword']"
            />
            @if (passwordErrors()['newPassword']) {
              <p class="mt-1 text-sm text-red-400">{{ passwordErrors()['newPassword'] }}</p>
            }
          </div>
          <div>
            <label for="confirmNewPassword" class="block text-secondary-400 text-sm mb-2">Potvrdit heslo</label>
            <input
              type="password"
              [(ngModel)]="passwordForm.confirmPassword"
              id="confirmNewPassword"
              class="w-full px-4 py-3 bg-secondary-700 border border-secondary-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
              [class.border-red-500]="passwordErrors()['confirmPassword']"
            />
            @if (passwordErrors()['confirmPassword']) {
              <p class="mt-1 text-sm text-red-400">{{ passwordErrors()['confirmPassword'] }}</p>
            }
          </div>
        </div>

        <!-- Password Requirements -->
        <div class="mt-4 p-4 bg-secondary-700/50 rounded-lg">
          <p class="text-secondary-400 text-sm mb-2">Heslo musi obsahovat:</p>
          <ul class="text-sm space-y-1">
            <li class="flex items-center gap-2" [class.text-green-400]="passwordForm.newPassword.length >= 8" [class.text-secondary-500]="passwordForm.newPassword.length < 8">
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                @if (passwordForm.newPassword.length >= 8) {
                  <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                } @else {
                  <circle cx="10" cy="10" r="3" />
                }
              </svg>
              Alespon 8 znaku
            </li>
            <li class="flex items-center gap-2" [class.text-green-400]="hasUppercase()" [class.text-secondary-500]="!hasUppercase()">
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                @if (hasUppercase()) {
                  <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                } @else {
                  <circle cx="10" cy="10" r="3" />
                }
              </svg>
              Velke pismeno
            </li>
            <li class="flex items-center gap-2" [class.text-green-400]="hasNumber()" [class.text-secondary-500]="!hasNumber()">
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                @if (hasNumber()) {
                  <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                } @else {
                  <circle cx="10" cy="10" r="3" />
                }
              </svg>
              Cislo
            </li>
          </ul>
        </div>

        <div class="mt-6 flex justify-end">
          <button
            type="button"
            (click)="changePassword()"
            [disabled]="changingPassword()"
            class="px-6 py-2 bg-secondary-700 hover:bg-secondary-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            @if (changingPassword()) {
              <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Menim...</span>
            } @else {
              <span>Zmenit heslo</span>
            }
          </button>
        </div>
      </div>

      <!-- Danger Zone -->
      <div class="bg-secondary-800 rounded-xl border border-danger-500/30 p-6">
        <h2 class="text-lg font-semibold text-danger-400 mb-4">Nebezpecna zona</h2>
        <p class="text-secondary-400 text-sm mb-4">
          Po smazani uctu budou vsechna vase data trvale odstranena. Tato akce je nevratna.
        </p>
        <button
          type="button"
          (click)="showDeleteConfirm.set(true)"
          class="px-6 py-2 bg-danger-600/20 hover:bg-danger-600/30 text-danger-400 font-medium rounded-lg transition-colors"
        >
          Smazat ucet
        </button>
      </div>

      <!-- Delete Confirmation Modal -->
      <ph-modal
        [isOpen]="showDeleteConfirm()"
        title="Smazat ucet"
        size="md"
        [showFooter]="true"
        (closeEvent)="showDeleteConfirm.set(false)"
      >
        <div class="space-y-4">
          <p class="text-slate-300">
            Opravdu chcete smazat svuj ucet? Tato akce je <strong class="text-red-400">nevratna</strong>.
          </p>
          <p class="text-slate-400 text-sm">
            Vsechna vase data, vcetne firem, person a obsahu budou trvale smazana.
          </p>
          <div>
            <label for="deleteConfirmInput" class="block text-slate-400 text-sm mb-2">
              Pro potvrzeni napiste "SMAZAT"
            </label>
            <input
              id="deleteConfirmInput"
              type="text"
              [(ngModel)]="deleteConfirmText"
              class="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
              placeholder="SMAZAT"
            />
          </div>
        </div>
        <div footer class="flex gap-3">
          <button
            type="button"
            (click)="showDeleteConfirm.set(false)"
            class="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
          >
            Zrusit
          </button>
          <button
            type="button"
            (click)="deleteAccount()"
            [disabled]="deleteConfirmText !== 'SMAZAT' || deletingAccount()"
            class="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
          >
            @if (deletingAccount()) {
              Mazani...
            } @else {
              Trvale smazat
            }
          </button>
        </div>
      </ph-modal>
    </div>
  `,
})
export class ProfileSettingsComponent implements OnInit {
  authStore = inject(AuthStore);
  private toastService = inject(PhToastService);

  profileForm: ProfileForm = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    language: 'cs',
  };

  passwordForm: PasswordForm = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  };

  saving = signal(false);
  changingPassword = signal(false);
  uploadingAvatar = signal(false);
  deletingAccount = signal(false);
  showDeleteConfirm = signal(false);
  deleteConfirmText = '';

  error = signal<string | null>(null);
  avatarError = signal<string | null>(null);
  avatarPreview = signal<string | null>(null);
  formErrors = signal<Record<string, string>>({});
  passwordErrors = signal<Record<string, string>>({});

  private lastAction: (() => Promise<void>) | null = null;

  fullName = computed(() => {
    const user = this.authStore.user();
    if (!user) return '';
    return `${user.firstName} ${user.lastName}`.trim();
  });

  initials = computed(() => {
    const user = this.authStore.user();
    if (!user) return '';
    const first = user.firstName?.[0] || '';
    const last = user.lastName?.[0] || '';
    return (first + last).toUpperCase();
  });

  roleLabel = computed(() => {
    const role = this.authStore.user()?.role;
    const labels: Record<string, string> = {
      supervisor: 'Supervisor',
      admin: 'Administrator',
      manager: 'Manazer',
      marketer: 'Marketer',
    };
    return labels[role || ''] || role || '';
  });

  ngOnInit(): void {
    const user = this.authStore.user();
    if (user) {
      this.profileForm = {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: '',
        language: 'cs',
      };
    }
  }

  hasUppercase(): boolean {
    return /[A-Z]/.test(this.passwordForm.newPassword);
  }

  hasNumber(): boolean {
    return /[0-9]/.test(this.passwordForm.newPassword);
  }

  validateProfileForm(): boolean {
    const errors: Record<string, string> = {};

    if (!this.profileForm.firstName.trim()) {
      errors['firstName'] = 'Jmeno je povinne';
    }

    if (!this.profileForm.lastName.trim()) {
      errors['lastName'] = 'Prijmeni je povinne';
    }

    if (!this.profileForm.email.trim()) {
      errors['email'] = 'Email je povinny';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.profileForm.email)) {
      errors['email'] = 'Neplatny format emailu';
    }

    this.formErrors.set(errors);
    return Object.keys(errors).length === 0;
  }

  validatePasswordForm(): boolean {
    const errors: Record<string, string> = {};

    if (!this.passwordForm.currentPassword) {
      errors['currentPassword'] = 'Soucasne heslo je povinne';
    }

    if (!this.passwordForm.newPassword) {
      errors['newPassword'] = 'Nove heslo je povinne';
    } else if (this.passwordForm.newPassword.length < 8) {
      errors['newPassword'] = 'Heslo musi mit alespon 8 znaku';
    } else if (!this.hasUppercase()) {
      errors['newPassword'] = 'Heslo musi obsahovat velke pismeno';
    } else if (!this.hasNumber()) {
      errors['newPassword'] = 'Heslo musi obsahovat cislo';
    }

    if (!this.passwordForm.confirmPassword) {
      errors['confirmPassword'] = 'Potvrzeni hesla je povinne';
    } else if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
      errors['confirmPassword'] = 'Hesla se neshoduji';
    }

    this.passwordErrors.set(errors);
    return Object.keys(errors).length === 0;
  }

  async onAvatarSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      this.avatarError.set('Vyberte prosim obrazek');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      this.avatarError.set('Obrazek musi byt mensi nez 5MB');
      return;
    }

    this.avatarError.set(null);
    this.uploadingAvatar.set(true);

    try {
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        this.avatarPreview.set(e.target?.result as string);
      };
      reader.readAsDataURL(file);

      // Simulate upload
      await new Promise((resolve) => setTimeout(resolve, 1500));

      this.toastService.success('Avatar byl uspesne nahran');
    } catch {
      this.avatarError.set('Nepodarilo se nahrat avatar. Zkuste to znovu.');
      this.avatarPreview.set(null);
    } finally {
      this.uploadingAvatar.set(false);
    }
  }

  async saveProfile(): Promise<void> {
    if (!this.validateProfileForm()) return;

    this.lastAction = () => this.saveProfile();
    this.saving.set(true);
    this.error.set(null);

    try {
      // API call would go here
      await new Promise((resolve) => setTimeout(resolve, 1000));
      this.toastService.success('Profil byl uspesne ulozen');
    } catch {
      this.error.set('Nepodarilo se ulozit profil. Zkuste to znovu.');
    } finally {
      this.saving.set(false);
    }
  }

  async changePassword(): Promise<void> {
    if (!this.validatePasswordForm()) return;

    this.lastAction = () => this.changePassword();
    this.changingPassword.set(true);
    this.error.set(null);

    try {
      // API call would go here
      await new Promise((resolve) => setTimeout(resolve, 1000));
      this.passwordForm = {
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      };
      this.passwordErrors.set({});
      this.toastService.success('Heslo bylo uspesne zmeneno');
    } catch {
      this.error.set('Nepodarilo se zmenit heslo. Zkuste to znovu.');
    } finally {
      this.changingPassword.set(false);
    }
  }

  async deleteAccount(): Promise<void> {
    if (this.deleteConfirmText !== 'SMAZAT') return;

    this.deletingAccount.set(true);

    try {
      // API call would go here
      await new Promise((resolve) => setTimeout(resolve, 1500));
      this.showDeleteConfirm.set(false);
      this.toastService.info('Ucet byl smazan');
      // Redirect to login would happen here
    } catch {
      this.toastService.error('Nepodarilo se smazat ucet. Zkuste to znovu.');
    } finally {
      this.deletingAccount.set(false);
      this.deleteConfirmText = '';
    }
  }

  async retryLastAction(): Promise<void> {
    this.error.set(null);
    if (this.lastAction) {
      await this.lastAction();
    }
  }
}
