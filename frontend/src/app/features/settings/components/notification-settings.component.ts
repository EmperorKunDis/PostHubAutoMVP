import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PhAlertComponent } from '../../../shared/components/ui/ph-alert/ph-alert.component';
import { PhToastService } from '../../../shared/components/ui/ph-toast/ph-toast.component';

type DigestFrequency = 'never' | 'daily' | 'weekly';

interface NotificationSetting {
  id: string;
  label: string;
  description: string;
  email: boolean;
  push: boolean;
  inApp: boolean;
}

interface NotificationGroup {
  id: string;
  title: string;
  icon: string;
  settings: NotificationSetting[];
}

interface DigestOption {
  value: DigestFrequency;
  label: string;
  description: string;
}

@Component({
  selector: 'app-notification-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, PhAlertComponent],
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

      <!-- Header -->
      <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
        <h2 class="text-lg font-semibold text-white mb-2">Nastaveni notifikaci</h2>
        <p class="text-secondary-400 text-sm">
          Zvolte, jak a kdy chcete byt informovani o dulezitych udalostech.
        </p>
      </div>

      <!-- Notification Groups -->
      @for (group of notificationGroups; track group.id) {
        <div class="bg-secondary-800 rounded-xl border border-secondary-700 overflow-hidden">
          <div class="p-6 border-b border-secondary-700">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 bg-secondary-700 rounded-lg flex items-center justify-center" [innerHTML]="group.icon"></div>
              <h3 class="text-white font-semibold">{{ group.title }}</h3>
            </div>
          </div>

          <div class="p-6">
            <!-- Header row (Desktop only) -->
            <div class="hidden md:grid grid-cols-12 gap-4 mb-4 text-secondary-400 text-sm">
              <div class="col-span-6"></div>
              <div class="col-span-2 text-center">Email</div>
              <div class="col-span-2 text-center">Push</div>
              <div class="col-span-2 text-center">V aplikaci</div>
            </div>

            <!-- Settings rows -->
            <div class="space-y-4">
              @for (setting of group.settings; track setting.id) {
                <div class="md:grid md:grid-cols-12 md:gap-4 md:items-center py-3 border-b border-secondary-700/50 last:border-0">
                  <!-- Label -->
                  <div class="md:col-span-6 mb-4 md:mb-0">
                    <p class="text-white font-medium">{{ setting.label }}</p>
                    <p class="text-secondary-400 text-sm">{{ setting.description }}</p>
                  </div>

                  <!-- Toggles -->
                  <div class="flex justify-between md:contents">
                    <!-- Email Toggle -->
                    <div class="md:col-span-2 flex flex-col md:flex-row items-center gap-1">
                      <span class="text-secondary-400 text-xs md:hidden">Email</span>
                      <button
                        type="button"
                        role="switch"
                        [attr.aria-checked]="setting.email"
                        (click)="toggleSetting(setting, 'email')"
                        class="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-secondary-800"
                        [class.bg-primary-600]="setting.email"
                        [class.bg-secondary-700]="!setting.email"
                      >
                        <span
                          class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
                          [class.translate-x-5]="setting.email"
                          [class.translate-x-0]="!setting.email"
                        ></span>
                      </button>
                    </div>

                    <!-- Push Toggle -->
                    <div class="md:col-span-2 flex flex-col md:flex-row items-center gap-1">
                      <span class="text-secondary-400 text-xs md:hidden">Push</span>
                      <button
                        type="button"
                        role="switch"
                        [attr.aria-checked]="setting.push"
                        (click)="toggleSetting(setting, 'push')"
                        class="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-secondary-800"
                        [class.bg-primary-600]="setting.push"
                        [class.bg-secondary-700]="!setting.push"
                      >
                        <span
                          class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
                          [class.translate-x-5]="setting.push"
                          [class.translate-x-0]="!setting.push"
                        ></span>
                      </button>
                    </div>

                    <!-- In-App Toggle -->
                    <div class="md:col-span-2 flex flex-col md:flex-row items-center gap-1">
                      <span class="text-secondary-400 text-xs md:hidden">V aplikaci</span>
                      <button
                        type="button"
                        role="switch"
                        [attr.aria-checked]="setting.inApp"
                        (click)="toggleSetting(setting, 'inApp')"
                        class="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-secondary-800"
                        [class.bg-primary-600]="setting.inApp"
                        [class.bg-secondary-700]="!setting.inApp"
                      >
                        <span
                          class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
                          [class.translate-x-5]="setting.inApp"
                          [class.translate-x-0]="!setting.inApp"
                        ></span>
                      </button>
                    </div>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      }

      <!-- Email Digest -->
      <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
        <h3 class="text-white font-semibold mb-4">Email souhrn</h3>
        <p class="text-secondary-400 text-sm mb-4">
          Zvolte, jak casto chcete dostavat souhrnny email s prehledem aktivit.
        </p>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          @for (option of digestOptions; track option.value) {
            <button
              type="button"
              (click)="setDigestFrequency(option.value)"
              class="flex items-start p-4 bg-secondary-700/50 rounded-lg text-left border-2 transition-all hover:border-secondary-500"
              [class.border-primary-500]="digestFrequency() === option.value"
              [class.border-transparent]="digestFrequency() !== option.value"
            >
              <div class="flex-1">
                <div class="flex items-center gap-2">
                  <div
                    class="w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all"
                    [class.border-primary-500]="digestFrequency() === option.value"
                    [class.bg-primary-500]="digestFrequency() === option.value"
                    [class.border-secondary-500]="digestFrequency() !== option.value"
                  >
                    @if (digestFrequency() === option.value) {
                      <div class="w-2 h-2 bg-white rounded-full"></div>
                    }
                  </div>
                  <p class="text-white font-medium">{{ option.label }}</p>
                </div>
                <p class="text-secondary-400 text-sm mt-1 ml-6">{{ option.description }}</p>
              </div>
            </button>
          }
        </div>
      </div>

      <!-- Quiet Hours -->
      <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
        <div class="flex items-start justify-between mb-4">
          <div class="flex-1">
            <h3 class="text-white font-semibold">Tichy rezim</h3>
            <p class="text-secondary-400 text-sm mt-1">
              Behem ticheho rezimu nebudou odesilany push notifikace.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            [attr.aria-checked]="quietHoursEnabled()"
            (click)="toggleQuietHours()"
            class="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-secondary-800"
            [class.bg-primary-600]="quietHoursEnabled()"
            [class.bg-secondary-700]="!quietHoursEnabled()"
          >
            <span
              class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
              [class.translate-x-5]="quietHoursEnabled()"
              [class.translate-x-0]="!quietHoursEnabled()"
            ></span>
          </button>
        </div>

        @if (quietHoursEnabled()) {
          <div class="grid grid-cols-2 gap-4 pt-4 border-t border-secondary-700 animate-in fade-in slide-in-from-top-2 duration-200">
            <div>
              <label for="quietHoursStart" class="block text-secondary-400 text-sm mb-2">Od</label>
              <input
                type="time"
                [ngModel]="quietHoursStart()"
                (ngModelChange)="quietHoursStart.set($event)"
                id="quietHoursStart"
                class="w-full px-4 py-3 bg-secondary-700 border border-secondary-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
              />
            </div>
            <div>
              <label for="quietHoursEnd" class="block text-secondary-400 text-sm mb-2">Do</label>
              <input
                type="time"
                [ngModel]="quietHoursEnd()"
                (ngModelChange)="quietHoursEnd.set($event)"
                id="quietHoursEnd"
                class="w-full px-4 py-3 bg-secondary-700 border border-secondary-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
              />
            </div>
          </div>
        }
      </div>

      <!-- Push Notification Permission -->
      @if (!pushPermissionGranted()) {
        <div class="bg-secondary-800 rounded-xl border border-warning-500/30 p-6">
          <div class="flex items-start gap-4">
            <div class="w-10 h-10 bg-warning-600/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <svg class="w-5 h-5 text-warning-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </div>
            <div class="flex-1">
              <h3 class="text-warning-400 font-semibold mb-1">Push notifikace jsou vypnute</h3>
              <p class="text-secondary-400 text-sm mb-4">
                Pro prijem push notifikaci musite povolit notifikace ve vasem prohlizeci.
              </p>
              <button
                type="button"
                (click)="requestPushPermission()"
                class="px-4 py-2 bg-warning-600 hover:bg-warning-700 text-white font-medium rounded-lg transition-colors"
              >
                Povolit notifikace
              </button>
            </div>
          </div>
        </div>
      }

      <!-- Save Button -->
      <div class="flex justify-end gap-3">
        @if (hasChanges()) {
          <button
            type="button"
            (click)="discardChanges()"
            class="px-4 py-2 text-secondary-400 hover:text-white transition-colors"
          >
            Zahodit zmeny
          </button>
        }
        <button
          type="button"
          (click)="saveAllSettings()"
          [disabled]="saving() || !hasChanges()"
          class="px-6 py-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center gap-2"
        >
          @if (saving()) {
            <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Ukladam...</span>
          } @else {
            <span>Ulozit nastaveni</span>
          }
        </button>
      </div>
    </div>
  `,
})
export class NotificationSettingsComponent {
  private toastService = inject(PhToastService);

  saving = signal(false);
  error = signal<string | null>(null);
  hasChanges = signal(false);
  pushPermissionGranted = signal(true);

  digestFrequency = signal<DigestFrequency>('daily');
  quietHoursEnabled = signal(false);
  quietHoursStart = signal('22:00');
  quietHoursEnd = signal('08:00');

  private lastAction: (() => Promise<void>) | null = null;

  digestOptions: DigestOption[] = [
    { value: 'never', label: 'Nikdy', description: 'Neodesilat souhrny' },
    { value: 'daily', label: 'Denne', description: 'Kazdy den rano' },
    { value: 'weekly', label: 'Tydne', description: 'Kazde pondeli rano' },
  ];

  notificationGroups: NotificationGroup[] = [
    {
      id: 'content',
      title: 'Obsah',
      icon: '<svg class="w-5 h-5 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>',
      settings: [
        {
          id: 'content_ready',
          label: 'Novy obsah k revizi',
          description: 'Kdyz je vygenerovan novy obsah ke schvaleni',
          email: true,
          push: true,
          inApp: true,
        },
        {
          id: 'content_approved',
          label: 'Obsah schvalen',
          description: 'Kdyz je vas obsah schvalen',
          email: true,
          push: false,
          inApp: true,
        },
        {
          id: 'content_rejected',
          label: 'Obsah zamitnut',
          description: 'Kdyz je vas obsah zamitnut s poznamkou',
          email: true,
          push: true,
          inApp: true,
        },
        {
          id: 'content_published',
          label: 'Obsah publikovan',
          description: 'Kdyz je vas obsah uspesne publikovan',
          email: false,
          push: false,
          inApp: true,
        },
      ],
    },
    {
      id: 'scheduling',
      title: 'Planovani',
      icon: '<svg class="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>',
      settings: [
        {
          id: 'schedule_reminder',
          label: 'Pripominka publikace',
          description: 'Upozorneni pred planovanou publikaci',
          email: true,
          push: true,
          inApp: true,
        },
        {
          id: 'schedule_failed',
          label: 'Selhani publikace',
          description: 'Kdyz se publikace nezdari',
          email: true,
          push: true,
          inApp: true,
        },
      ],
    },
    {
      id: 'team',
      title: 'Tym',
      icon: '<svg class="w-5 h-5 text-success-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>',
      settings: [
        {
          id: 'team_invite',
          label: 'Pozvanky do tymu',
          description: 'Kdyz vas nekdo pozve do tymu',
          email: true,
          push: false,
          inApp: true,
        },
        {
          id: 'team_mention',
          label: 'Zminky',
          description: 'Kdyz vas nekdo zmini v komentari',
          email: true,
          push: true,
          inApp: true,
        },
        {
          id: 'team_assignment',
          label: 'Prirazeni ukolu',
          description: 'Kdyz vam je prirazen novy ukol',
          email: true,
          push: true,
          inApp: true,
        },
      ],
    },
    {
      id: 'system',
      title: 'System',
      icon: '<svg class="w-5 h-5 text-warning-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>',
      settings: [
        {
          id: 'system_updates',
          label: 'Aktualizace systemu',
          description: 'Informace o novych funkcich a zmenach',
          email: true,
          push: false,
          inApp: true,
        },
        {
          id: 'billing_alerts',
          label: 'Upozorneni k fakturaci',
          description: 'Blizici se platby a zmeny v tarifu',
          email: true,
          push: false,
          inApp: true,
        },
        {
          id: 'usage_alerts',
          label: 'Upozorneni na vyuziti',
          description: 'Kdyz se blizite k limitu',
          email: true,
          push: true,
          inApp: true,
        },
      ],
    },
  ];

  toggleSetting(setting: NotificationSetting, type: 'email' | 'push' | 'inApp'): void {
    setting[type] = !setting[type];
    this.hasChanges.set(true);
  }

  setDigestFrequency(frequency: DigestFrequency): void {
    this.digestFrequency.set(frequency);
    this.hasChanges.set(true);
  }

  toggleQuietHours(): void {
    this.quietHoursEnabled.update((v) => !v);
    this.hasChanges.set(true);
  }

  async requestPushPermission(): Promise<void> {
    try {
      const permission = await Notification.requestPermission();
      this.pushPermissionGranted.set(permission === 'granted');

      if (permission === 'granted') {
        this.toastService.success('Push notifikace byly povoleny');
      } else {
        this.toastService.warning('Push notifikace nebyly povoleny');
      }
    } catch {
      this.toastService.error('Nepodarilo se pozadat o povoleni notifikaci');
    }
  }

  discardChanges(): void {
    // Reset to original values - in real app would reload from API
    this.hasChanges.set(false);
    this.toastService.info('Zmeny byly zahozeny');
  }

  async saveAllSettings(): Promise<void> {
    this.lastAction = () => this.saveAllSettings();
    this.saving.set(true);
    this.error.set(null);

    try {
      // Collect all settings
      const settings = {
        notifications: this.notificationGroups.flatMap((g) =>
          g.settings.map((s) => ({
            id: s.id,
            email: s.email,
            push: s.push,
            inApp: s.inApp,
          }))
        ),
        digestFrequency: this.digestFrequency(),
        quietHours: this.quietHoursEnabled()
          ? {
              enabled: true,
              start: this.quietHoursStart(),
              end: this.quietHoursEnd(),
            }
          : { enabled: false },
      };

      // API call would go here - simulated delay
      void settings; // Suppress unused variable lint warning
      await new Promise((resolve) => setTimeout(resolve, 1000));

      this.hasChanges.set(false);
      this.toastService.success('Nastaveni bylo ulozeno');
    } catch {
      this.error.set('Nepodarilo se ulozit nastaveni. Zkuste to znovu.');
    } finally {
      this.saving.set(false);
    }
  }

  async retryLastAction(): Promise<void> {
    this.error.set(null);
    if (this.lastAction) {
      await this.lastAction();
    }
  }
}
