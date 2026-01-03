import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../modal/modal.component';

@Component({
  selector: 'app-approval-actions',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex gap-3">
      <!-- Approve button -->
      <button
        (click)="approved.emit()"
        [disabled]="loading()"
        class="px-6 py-2 bg-success-600 hover:bg-success-500 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
      >
        @if (loading()) {
          <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        }
        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
        </svg>
        Schválit
      </button>

      <!-- Reject button -->
      <button
        (click)="showRejectModal.set(true)"
        [disabled]="loading()"
        class="px-6 py-2 bg-secondary-700 hover:bg-secondary-600 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
      >
        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
        Zamítnout
      </button>

      <!-- Regenerate button -->
      @if (showRegenerate()) {
        <button
          (click)="regenerated.emit()"
          [disabled]="loading()"
          class="px-6 py-2 bg-primary-600 hover:bg-primary-500 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Regenerovat
        </button>
      }
    </div>

    <!-- Reject Modal -->
    @if (showRejectModal()) {
      <app-modal
        title="Důvod zamítnutí"
        size="md"
        (closed)="showRejectModal.set(false)"
      >
        <div class="space-y-4">
          <p class="text-secondary-300">
            Prosím uveďte důvod zamítnutí, aby mohl být obsah vylepšen.
          </p>

          <textarea
            [ngModel]="rejectReason()"
            (ngModelChange)="rejectReason.set($event)"
            class="w-full h-32 bg-secondary-700 border border-secondary-600 rounded-lg p-3 text-white placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
            placeholder="Popište co je špatně a jak by měl být obsah upraven..."
          ></textarea>

          <!-- Quick reasons -->
          <div class="flex flex-wrap gap-2">
            <span class="text-secondary-400 text-sm">Rychlé důvody:</span>
            @for (reason of quickReasons; track reason) {
              <button
                (click)="rejectReason.set(reason)"
                class="px-3 py-1 text-sm bg-secondary-700 hover:bg-secondary-600 text-secondary-300 rounded-full transition-colors"
              >
                {{ reason }}
              </button>
            }
          </div>
        </div>

        <div modal-footer class="flex justify-end gap-3">
          <button
            (click)="showRejectModal.set(false)"
            class="px-4 py-2 text-secondary-400 hover:text-white transition-colors"
          >
            Zrušit
          </button>
          <button
            (click)="submitReject()"
            [disabled]="!rejectReason().trim()"
            class="px-6 py-2 bg-danger-600 hover:bg-danger-500 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Zamítnout
          </button>
        </div>
      </app-modal>
    }
  `,
})
export class ApprovalActionsComponent {
  // Signal inputs
  readonly loading = input<boolean>(false);
  readonly showRegenerate = input<boolean>(true);

  // Signal outputs
  readonly approved = output<void>();
  readonly rejected = output<string>();
  readonly regenerated = output<void>();

  // Local state
  showRejectModal = signal(false);
  rejectReason = signal('');

  quickReasons = [
    'Nesedí tón komunikace',
    'Příliš formální',
    'Příliš neformální',
    'Chybí klíčové informace',
    'Factual error',
  ];

  submitReject(): void {
    const reason = this.rejectReason().trim();
    if (reason) {
      this.rejected.emit(reason);
      this.showRejectModal.set(false);
      this.rejectReason.set('');
    }
  }
}
