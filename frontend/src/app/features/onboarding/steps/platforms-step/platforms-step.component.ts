import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SocialPlatform } from '../../../../core/models';

interface PlatformOption {
  id: SocialPlatform;
  name: string;
  icon: string;
  color: string;
  description: string;
}

@Component({
  selector: 'app-platforms-step',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8">
      <div class="text-center">
        <h1 class="text-3xl font-bold text-white mb-2">Vyberte platformy</h1>
        <p class="text-secondary-400">
          Na kterych socialnich sitich chcete publikovat obsah?
        </p>
      </div>

      <!-- Platform Grid -->
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-4">
        @for (platform of platforms; track platform.id) {
          <button
            (click)="togglePlatform(platform.id)"
            class="relative bg-secondary-800 rounded-xl border-2 p-6 transition-all hover:border-secondary-600"
            [class.border-primary-500]="isSelected(platform.id)"
            [class.ring-2]="isSelected(platform.id)"
            [class.ring-primary-500]="isSelected(platform.id)"
            [class.border-secondary-700]="!isSelected(platform.id)"
            role="checkbox"
            [attr.aria-checked]="isSelected(platform.id)"
            [attr.aria-label]="platform.name"
          >
            <!-- Selection Indicator -->
            @if (isSelected(platform.id)) {
              <div class="absolute top-2 right-2 w-5 h-5 bg-primary-600 rounded-full flex items-center justify-center">
                <svg class="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                </svg>
              </div>
            }

            <div class="flex flex-col items-center text-center">
              <div
                class="w-14 h-14 rounded-xl flex items-center justify-center mb-3 text-white"
                [class]="platform.color"
              >
                <span [innerHTML]="platform.icon" class="w-8 h-8"></span>
              </div>
              <span class="text-white font-medium">{{ platform.name }}</span>
            </div>
          </button>
        }
      </div>

      <!-- Selection Summary -->
      @if (selectedCount() > 0) {
        <div class="bg-primary-600/10 border border-primary-500/30 rounded-xl p-4">
          <div class="flex items-center gap-3">
            <svg class="w-5 h-5 text-primary-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p class="text-primary-300 text-sm">
              Vybrano {{ selectedCount() }} {{ platformsText() }}: {{ selectedNames() }}
            </p>
          </div>
        </div>
      }

      <!-- Info -->
      <div class="bg-secondary-800/50 rounded-xl border border-secondary-700 p-4">
        <div class="flex items-start gap-3">
          <svg class="w-5 h-5 text-secondary-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p class="text-secondary-300 text-sm">
              Obsah bude automaticky prizpusoben formatu kazde platformy.
              Muzete vybrat vice platforem najednou.
            </p>
          </div>
        </div>
      </div>

      <!-- Validation Error -->
      @if (showError()) {
        <div class="bg-danger-500/20 border border-danger-500/50 rounded-xl p-4">
          <div class="flex items-center gap-3">
            <svg class="w-5 h-5 text-danger-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p class="text-danger-400 text-sm">Vyberte alespon jednu platformu pro pokracovani.</p>
          </div>
        </div>
      }

      <!-- Actions -->
      <div class="flex flex-col sm:flex-row gap-3">
        <button
          (click)="goBack()"
          class="flex-1 px-6 py-3 bg-secondary-700 hover:bg-secondary-600 text-white font-medium rounded-xl transition-colors"
        >
          Zpet
        </button>
        <button
          (click)="continue()"
          [disabled]="selectedCount() === 0"
          class="flex-1 px-6 py-3 bg-primary-600 hover:bg-primary-500 text-white font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Pokracovat ({{ selectedCount() }} {{ platformsText() }})
        </button>
      </div>
    </div>
  `,
})
export class PlatformsStepComponent {
  private readonly router = inject(Router);

  readonly platforms: PlatformOption[] = [
    {
      id: 'facebook',
      name: 'Facebook',
      description: 'Nejvetsi socialni sit',
      icon: '<svg fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>',
      color: 'bg-blue-600',
    },
    {
      id: 'instagram',
      name: 'Instagram',
      description: 'Vizualni obsah',
      icon: '<svg fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>',
      color: 'bg-gradient-to-br from-purple-600 via-pink-600 to-orange-500',
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      description: 'Profesionalni sit',
      icon: '<svg fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
      color: 'bg-blue-700',
    },
    {
      id: 'twitter',
      name: 'X (Twitter)',
      description: 'Kratke zpravy',
      icon: '<svg fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
      color: 'bg-black',
    },
    {
      id: 'tiktok',
      name: 'TikTok',
      description: 'Kratka videa',
      icon: '<svg fill="currentColor" viewBox="0 0 24 24"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>',
      color: 'bg-black',
    },
  ];

  readonly selectedPlatforms = signal<SocialPlatform[]>(['facebook', 'instagram', 'linkedin']);
  readonly showError = signal(false);

  readonly selectedCount = computed(() => this.selectedPlatforms().length);

  readonly platformsText = computed(() => {
    const count = this.selectedCount();
    if (count === 1) return 'platforma';
    if (count >= 2 && count <= 4) return 'platformy';
    return 'platforem';
  });

  readonly selectedNames = computed(() => {
    const selected = this.selectedPlatforms();
    return this.platforms
      .filter((p) => selected.includes(p.id))
      .map((p) => p.name)
      .join(', ');
  });

  isSelected(platformId: SocialPlatform): boolean {
    return this.selectedPlatforms().includes(platformId);
  }

  togglePlatform(platformId: SocialPlatform): void {
    const current = this.selectedPlatforms();
    if (current.includes(platformId)) {
      this.selectedPlatforms.set(current.filter((p) => p !== platformId));
    } else {
      this.selectedPlatforms.set([...current, platformId]);
    }
    this.showError.set(false);
  }

  goBack(): void {
    this.router.navigate(['/onboarding/personas-select']);
  }

  continue(): void {
    if (this.selectedPlatforms().length === 0) {
      this.showError.set(true);
      return;
    }

    // Save selected platforms
    sessionStorage.setItem(
      'onboarding_platforms',
      JSON.stringify(this.selectedPlatforms())
    );
    this.router.navigate(['/onboarding/subscription']);
  }
}
