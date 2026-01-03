import { ChangeDetectionStrategy, Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContentStatus } from '../../../core/models';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="badge-base inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
      [ngClass]="statusClasses()"
    >
      @if (showDot()) {
        <span
          class="w-1.5 h-1.5 rounded-full mr-1.5"
          [ngClass]="dotClasses()"
        ></span>
      }
      {{ statusLabel() }}
    </span>
  `,
})
export class StatusBadgeComponent {
  // Signal inputs
  status = input.required<ContentStatus>();
  showDot = input<boolean>(true);

  // Computed values
  statusClasses = computed(() => {
    const classes: Record<ContentStatus, string> = {
      draft: 'bg-secondary-700 text-secondary-300',
      pending_approval: 'bg-warning-500/20 text-warning-400',
      approved: 'bg-success-500/20 text-success-400',
      rejected: 'bg-danger-500/20 text-danger-400',
      published: 'bg-primary-500/20 text-primary-400',
      scheduled: 'bg-info-500/20 text-info-400',
    };
    return classes[this.status()] || classes['draft'];
  });

  dotClasses = computed(() => {
    const classes: Record<ContentStatus, string> = {
      draft: 'bg-secondary-400',
      pending_approval: 'bg-warning-400',
      approved: 'bg-success-400',
      rejected: 'bg-danger-400',
      published: 'bg-primary-400',
      scheduled: 'bg-info-400',
    };
    return classes[this.status()] || classes['draft'];
  });

  statusLabel = computed(() => {
    const labels: Record<ContentStatus, string> = {
      draft: 'Draft',
      pending_approval: 'Pending Approval',
      approved: 'Approved',
      rejected: 'Rejected',
      published: 'Published',
      scheduled: 'Scheduled',
    };
    return labels[this.status()] || this.status();
  });
}
