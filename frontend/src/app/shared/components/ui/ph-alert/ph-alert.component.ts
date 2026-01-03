
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type PhAlertType = 'success' | 'error' | 'warning' | 'info';

@Component({
    selector: 'ph-alert',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div
      class="rounded-xl p-4 border flex items-start gap-3 transition-colors"
      [ngClass]="getClasses()"
      role="alert"
    >
      <div class="flex-shrink-0 mt-0.5">
        @if (type() === 'success') {
          <svg class="h-5 w-5 text-emerald-400" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
          </svg>
        } @else if (type() === 'error') {
          <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
          </svg>
        } @else if (type() === 'warning') {
          <svg class="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
          </svg>
        } @else {
          <svg class="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
          </svg>
        }
      </div>
      <div>
        @if (title()) {
          <h3 class="text-sm font-medium mb-1" [ngClass]="getTitleColors()">{{ title() }}</h3>
        }
        <div class="text-sm opacity-90" [ngClass]="getTextColors()">
          <ng-content></ng-content>
        </div>
      </div>
    </div>
  `,
})
export class PhAlertComponent {
    type = input<PhAlertType>('info');
    title = input<string>();

    getClasses(): string {
        const map: Record<PhAlertType, string> = {
            success: 'bg-emerald-900/20 border-emerald-500/20',
            error: 'bg-red-900/20 border-red-500/20',
            warning: 'bg-yellow-900/20 border-yellow-500/20',
            info: 'bg-blue-900/20 border-blue-500/20',
        };
        return map[this.type()];
    }

    getTitleColors(): string {
        const map: Record<PhAlertType, string> = {
            success: 'text-emerald-400',
            error: 'text-red-400',
            warning: 'text-yellow-400',
            info: 'text-blue-400',
        };
        return map[this.type()];
    }

    getTextColors(): string {
        const map: Record<PhAlertType, string> = {
            success: 'text-emerald-200',
            error: 'text-red-200',
            warning: 'text-yellow-200',
            info: 'text-blue-200',
        };
        return map[this.type()];
    }
}
