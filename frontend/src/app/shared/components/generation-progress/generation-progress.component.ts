import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy,
  signal,
  inject,
  input,
  output,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { GenerationService } from '../../../data/services/generation.service';
import { SSEJobEvent, AIJobStatus } from '../../../core/models';

export interface GenerationProgressState {
  status: AIJobStatus | 'connecting' | 'error';
  progress: number;
  message: string;
  error?: string;
  outputData?: Record<string, unknown>;
}

@Component({
  selector: 'app-generation-progress',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rounded-lg border border-secondary-700 bg-secondary-800/50 p-6">
      <!-- Status Icon and Title -->
      <div class="flex items-center gap-4 mb-4">
        <div class="flex-shrink-0">
          @switch (state().status) {
            @case ('connecting') {
              <div class="w-10 h-10 rounded-full bg-primary-500/20 flex items-center justify-center">
                <div class="w-5 h-5 animate-spin rounded-full border-2 border-primary-500 border-t-transparent"></div>
              </div>
            }
            @case ('pending') {
              <div class="w-10 h-10 rounded-full bg-secondary-600 flex items-center justify-center">
                <svg class="w-5 h-5 text-secondary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
            }
            @case ('processing') {
              <div class="w-10 h-10 rounded-full bg-primary-500/20 flex items-center justify-center">
                <div class="w-5 h-5 animate-spin rounded-full border-2 border-primary-500 border-t-transparent"></div>
              </div>
            }
            @case ('completed') {
              <div class="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                <svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                </svg>
              </div>
            }
            @case ('failed') {
              <div class="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center">
                <svg class="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </div>
            }
            @case ('cancelled') {
              <div class="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
                <svg class="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                </svg>
              </div>
            }
            @default {
              <div class="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center">
                <svg class="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
            }
          }
        </div>
        <div class="flex-1">
          <h3 class="text-lg font-medium text-white">{{ title() }}</h3>
          <p class="text-sm text-secondary-400">{{ state().message }}</p>
        </div>
        @if (showCancel() && isRunning()) {
          <button
            type="button"
            class="px-3 py-1.5 text-sm text-secondary-400 hover:text-white transition-colors"
            (click)="onCancel()"
          >
            Cancel
          </button>
        }
      </div>

      <!-- Progress Bar -->
      @if (isRunning() || state().status === 'completed') {
        <div class="mt-4">
          <div class="flex justify-between text-sm text-secondary-400 mb-2">
            <span>Progress</span>
            <span>{{ state().progress }}%</span>
          </div>
          <div class="h-2 bg-secondary-700 rounded-full overflow-hidden">
            <div
              class="h-full transition-all duration-300 ease-out rounded-full"
              [class.bg-primary-500]="isRunning()"
              [class.bg-green-500]="state().status === 'completed'"
              [style.width.%]="state().progress"
            ></div>
          </div>
        </div>
      }

      <!-- Error Message -->
      @if (state().error) {
        <div class="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
          <p class="text-sm text-red-400">{{ state().error }}</p>
        </div>
      }
    </div>
  `,
})
export class GenerationProgressComponent implements OnInit, OnDestroy {
  private readonly generationService = inject(GenerationService);
  private subscription?: Subscription;

  // Signal inputs
  readonly jobId = input.required<string>();
  readonly title = input<string>('Generating...');
  readonly showCancel = input<boolean>(true);
  readonly autoStart = input<boolean>(true);

  // Signal outputs
  readonly completed = output<Record<string, unknown>>();
  readonly failed = output<string>();
  readonly cancelled = output<void>();
  readonly progressChange = output<GenerationProgressState>();

  // Internal state
  state = signal<GenerationProgressState>({
    status: 'connecting',
    progress: 0,
    message: 'Connecting...',
  });

  // Computed for running check
  readonly isRunning = computed(() => {
    const status = this.state().status;
    return status === 'connecting' || status === 'pending' || status === 'processing';
  });

  ngOnInit(): void {
    if (this.autoStart() && this.jobId()) {
      this.startStreaming();
    }
  }

  ngOnDestroy(): void {
    this.stopStreaming();
  }

  startStreaming(): void {
    if (this.subscription) {
      this.stopStreaming();
    }

    this.state.set({
      status: 'connecting',
      progress: 0,
      message: 'Connecting to generation stream...',
    });

    this.subscription = this.generationService.streamJobProgress(this.jobId()).subscribe({
      next: (event: SSEJobEvent) => this.handleEvent(event),
      error: (err) => {
        this.state.set({
          status: 'error',
          progress: 0,
          message: 'Connection error',
          error: err.message || 'Failed to connect to generation stream',
        });
        this.failed.emit(err.message);
      },
    });
  }

  stopStreaming(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
      this.subscription = undefined;
    }
    this.generationService.closeConnection(this.jobId());
  }

  onCancel(): void {
    this.generationService.cancelJob(this.jobId()).then(() => {
      this.state.set({
        status: 'cancelled',
        progress: this.state().progress,
        message: 'Generation cancelled',
      });
      this.cancelled.emit();
    });
  }

  private handleEvent(event: SSEJobEvent): void {
    switch (event.type) {
      case 'progress':
        this.state.set({
          status: event.data.status,
          progress: event.data.progress,
          message: event.data.message,
        });
        this.progressChange.emit(this.state());
        break;

      case 'completed':
        this.state.set({
          status: 'completed',
          progress: 100,
          message: event.data.message,
          outputData: event.data.outputData,
        });
        this.completed.emit(event.data.outputData);
        break;

      case 'failed':
        this.state.set({
          status: 'failed',
          progress: this.state().progress,
          message: 'Generation failed',
          error: event.data.errorMessage,
        });
        this.failed.emit(event.data.errorMessage);
        break;

      case 'cancelled':
        this.state.set({
          status: 'cancelled',
          progress: this.state().progress,
          message: event.data.message,
        });
        this.cancelled.emit();
        break;

      case 'error':
        this.state.set({
          status: 'error',
          progress: this.state().progress,
          message: 'Error occurred',
          error: event.data.message,
        });
        this.failed.emit(event.data.message);
        break;

      case 'timeout':
        this.state.set({
          status: 'error',
          progress: this.state().progress,
          message: 'Connection timed out',
          error: event.data.message,
        });
        this.failed.emit(event.data.message);
        break;

      case 'heartbeat':
        // Keep-alive, no state change needed
        break;
    }
  }
}
