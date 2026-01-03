import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnDestroy,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription } from 'rxjs';
import { PersonaStore } from '../../../../core/stores/persona.store';
import { GenerationService } from '../../../../data/services/generation.service';
import { SSEJobEvent } from '../../../../core/models';

@Component({
  selector: 'app-personas-generate-step',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8">
      <div class="text-center">
        <h1 class="text-3xl font-bold text-white mb-2">Generujeme persony</h1>
        <p class="text-secondary-400">
          AI vytvari unikatni autory obsahu pro vasi firmu.
        </p>
      </div>

      <!-- Progress -->
      <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-8">
        <div class="flex flex-col items-center">
          <!-- Animated Icon -->
          <div class="relative w-24 h-24 mb-6">
            @if (!error() && !cancelled()) {
              <div class="absolute inset-0 rounded-full bg-primary-600/20 animate-ping"></div>
            }
            <div
              class="relative w-24 h-24 rounded-full flex items-center justify-center"
              [class.bg-gradient-to-br]="!error() && !cancelled()"
              [class.from-primary-500]="!error() && !cancelled()"
              [class.to-purple-600]="!error() && !cancelled()"
              [class.bg-danger-600]="error()"
              [class.bg-secondary-600]="cancelled()"
            >
              @if (error()) {
                <svg class="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              } @else if (cancelled()) {
                <svg class="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              } @else {
                <svg class="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              }
            </div>
          </div>

          <!-- Progress Bar -->
          <div class="w-full max-w-xs mb-4">
            <div class="h-2 bg-secondary-700 rounded-full overflow-hidden">
              <div
                class="h-full transition-all duration-500 ease-out"
                [class.bg-gradient-to-r]="!error()"
                [class.from-primary-500]="!error()"
                [class.to-purple-600]="!error()"
                [class.bg-danger-500]="error()"
                [style.width.%]="progress()"
              ></div>
            </div>
          </div>

          <p class="text-white font-medium mb-2">
            {{ progress() }}% dokonceno
          </p>

          <p class="text-secondary-400 text-sm text-center max-w-sm">
            {{ statusMessage() }}
          </p>

          <!-- Cancel Button -->
          @if (isGenerating() && !cancelling()) {
            <button
              (click)="cancelGeneration()"
              class="mt-6 px-4 py-2 bg-secondary-700 hover:bg-secondary-600 text-secondary-300 hover:text-white text-sm font-medium rounded-lg transition-colors"
            >
              Zrusit generovani
            </button>
          }

          @if (cancelling()) {
            <p class="mt-6 text-secondary-400 text-sm">Rusim generovani...</p>
          }
        </div>
      </div>

      <!-- Info Cards -->
      @if (!error() && !cancelled()) {
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="bg-secondary-800/50 rounded-xl border border-secondary-700 p-4 text-center">
            <div class="w-10 h-10 bg-primary-600/20 rounded-lg flex items-center justify-center mx-auto mb-2">
              <svg class="w-5 h-5 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <p class="text-secondary-300 text-sm">Unikatni osobnosti</p>
          </div>
          <div class="bg-secondary-800/50 rounded-xl border border-secondary-700 p-4 text-center">
            <div class="w-10 h-10 bg-purple-600/20 rounded-lg flex items-center justify-center mx-auto mb-2">
              <svg class="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <p class="text-secondary-300 text-sm">Konzistentni styl</p>
          </div>
          <div class="bg-secondary-800/50 rounded-xl border border-secondary-700 p-4 text-center">
            <div class="w-10 h-10 bg-success-600/20 rounded-lg flex items-center justify-center mx-auto mb-2">
              <svg class="w-5 h-5 text-success-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
              </svg>
            </div>
            <p class="text-secondary-300 text-sm">Brand voice</p>
          </div>
        </div>
      }

      <!-- Error State -->
      @if (error()) {
        <div class="bg-danger-500/20 border border-danger-500/50 rounded-xl p-4">
          <div class="flex items-start gap-3">
            <svg class="w-5 h-5 text-danger-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div class="flex-1">
              <p class="text-danger-400 font-medium">Chyba pri generovani</p>
              <p class="text-danger-400/80 text-sm mt-1">{{ error() }}</p>
            </div>
          </div>
          <div class="flex gap-3 mt-4">
            <button
              (click)="retryGeneration()"
              class="px-4 py-2 bg-danger-600 hover:bg-danger-500 text-white font-medium rounded-lg transition-colors"
            >
              Zkusit znovu
            </button>
            <button
              (click)="goBack()"
              class="px-4 py-2 bg-secondary-700 hover:bg-secondary-600 text-white font-medium rounded-lg transition-colors"
            >
              Zpet
            </button>
          </div>
        </div>
      }

      <!-- Cancelled State -->
      @if (cancelled()) {
        <div class="bg-secondary-800/50 border border-secondary-700 rounded-xl p-4">
          <div class="flex items-start gap-3">
            <svg class="w-5 h-5 text-secondary-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
            <div class="flex-1">
              <p class="text-secondary-300 font-medium">Generovani zruseno</p>
              <p class="text-secondary-400 text-sm mt-1">Muzete to zkusit znovu nebo se vratit zpet.</p>
            </div>
          </div>
          <div class="flex gap-3 mt-4">
            <button
              (click)="retryGeneration()"
              class="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white font-medium rounded-lg transition-colors"
            >
              Zkusit znovu
            </button>
            <button
              (click)="goBack()"
              class="px-4 py-2 bg-secondary-700 hover:bg-secondary-600 text-white font-medium rounded-lg transition-colors"
            >
              Zpet
            </button>
          </div>
        </div>
      }
    </div>
  `,
})
export class PersonasGenerateStepComponent implements OnInit, OnDestroy {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly personaStore = inject(PersonaStore);
  private readonly generationService = inject(GenerationService);

  readonly progress = signal(0);
  readonly statusMessage = signal('Analyzuji brand DNA vasi firmy...');
  readonly error = signal<string | null>(null);
  readonly cancelled = signal(false);
  readonly isGenerating = signal(false);
  readonly cancelling = signal(false);

  private currentJobId: string | null = null;
  private sseSubscription: Subscription | null = null;

  private static readonly DEFAULT_PERSONA_COUNT = 6;

  ngOnInit(): void {
    const companyId = sessionStorage.getItem('onboarding_company_id');
    if (!companyId) {
      this.router.navigate(['/onboarding/company-search']);
      return;
    }

    this.startGeneration(companyId);
  }

  ngOnDestroy(): void {
    this.cleanupSSE();
  }

  private async startGeneration(companyId: string): Promise<void> {
    this.isGenerating.set(true);
    this.error.set(null);
    this.cancelled.set(false);
    this.progress.set(0);
    this.statusMessage.set('Analyzuji brand DNA vasi firmy...');

    try {
      // Start the generation job and get SSE stream
      this.sseSubscription = this.generationService
        .startAndStreamJob('generatePersonas', companyId, {
          count: PersonasGenerateStepComponent.DEFAULT_PERSONA_COUNT,
        })
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (event) => this.handleSSEEvent(event),
          error: (err) => this.handleSSEError(err),
          complete: () => {
            // Stream completed normally
          },
        });
    } catch (err) {
      this.isGenerating.set(false);
      this.error.set('Nepodarilo se spustit generovani person. Zkuste to prosim znovu.');
    }
  }

  private handleSSEEvent(event: SSEJobEvent): void {
    switch (event.type) {
      case 'progress':
        this.currentJobId = event.data.jobId;
        this.progress.set(event.data.progress);
        this.updateStatusMessage(event.data.progress);
        if (event.data.message) {
          this.statusMessage.set(event.data.message);
        }
        break;

      case 'completed':
        this.progress.set(100);
        this.statusMessage.set('Persony uspesne vygenerovany!');
        this.isGenerating.set(false);
        this.onGenerationComplete();
        break;

      case 'failed':
        this.isGenerating.set(false);
        this.error.set(event.data.errorMessage || 'Generovani selhalo');
        break;

      case 'cancelled':
        this.isGenerating.set(false);
        this.cancelled.set(true);
        this.cancelling.set(false);
        break;

      case 'error':
        this.isGenerating.set(false);
        this.error.set(event.data.message || 'Doslo k chybe pripojeni');
        break;

      case 'timeout':
        this.isGenerating.set(false);
        this.error.set('Generovani trvalo prilis dlouho. Zkuste to prosim znovu.');
        break;

      case 'heartbeat':
        // Keep-alive, no action needed
        break;
    }
  }

  private handleSSEError(err: Error): void {
    this.isGenerating.set(false);
    this.error.set(err.message || 'Doslo k chybe pri generovani');
  }

  private async onGenerationComplete(): Promise<void> {
    const companyId = sessionStorage.getItem('onboarding_company_id');
    if (companyId) {
      try {
        await this.personaStore.loadPersonas(companyId);
      } catch {
        // Non-critical, continue anyway
      }
    }
    this.router.navigate(['/onboarding/personas-select']);
  }

  private updateStatusMessage(progress: number): void {
    if (progress < 20) {
      this.statusMessage.set('Analyzuji brand DNA vasi firmy...');
    } else if (progress < 40) {
      this.statusMessage.set('Vytvarim osobnostni profily...');
    } else if (progress < 60) {
      this.statusMessage.set('Definuji styly psani...');
    } else if (progress < 80) {
      this.statusMessage.set('Generuji vizualni identity...');
    } else {
      this.statusMessage.set('Dokoncuji persony...');
    }
  }

  async cancelGeneration(): Promise<void> {
    if (!this.currentJobId || this.cancelling()) return;

    this.cancelling.set(true);
    try {
      await this.generationService.cancelJob(this.currentJobId);
      // The SSE stream will receive a 'cancelled' event
    } catch {
      this.cancelling.set(false);
      // If cancel fails, still cleanup
      this.cleanupSSE();
      this.cancelled.set(true);
      this.isGenerating.set(false);
    }
  }

  private cleanupSSE(): void {
    if (this.sseSubscription) {
      this.sseSubscription.unsubscribe();
      this.sseSubscription = null;
    }
    if (this.currentJobId) {
      this.generationService.closeConnection(this.currentJobId);
      this.currentJobId = null;
    }
  }

  retryGeneration(): void {
    this.cleanupSSE();
    this.error.set(null);
    this.cancelled.set(false);
    const companyId = sessionStorage.getItem('onboarding_company_id');
    if (companyId) {
      this.startGeneration(companyId);
    }
  }

  goBack(): void {
    this.cleanupSSE();
    this.router.navigate(['/onboarding/company-details']);
  }
}
