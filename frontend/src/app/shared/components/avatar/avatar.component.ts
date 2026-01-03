import { ChangeDetectionStrategy, Component, input, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type AvatarStatus = 'online' | 'offline' | 'busy' | 'away' | null;

@Component({
  selector: 'app-avatar',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="relative inline-flex">
      <div [ngClass]="avatarClasses()">
        @if (src() && !imageError()) {
          <img
            [src]="src()"
            [alt]="name() || 'Avatar'"
            class="w-full h-full object-cover"
            (error)="onImageError()"
          />
        } @else {
          <span class="font-bold text-white">{{ initials() }}</span>
        }
      </div>

      @if (status()) {
        <span [ngClass]="statusClasses()"></span>
      }
    </div>
  `,
  styles: [`
    :host { display: inline-flex; }

    .avatar-base {
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      font-family: 'Manrope', sans-serif;
    }

    .avatar-gradient {
      background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%);
    }

    .avatar-ring {
      padding: 2px;
      background: linear-gradient(135deg, #8b5cf6, #3b82f6, #06b6d4, #10b981);
    }

    .avatar-ring > img,
    .avatar-ring > span {
      background: #0f172a;
      border-radius: inherit;
    }

    /* Sizes */
    .size-xs { width: 24px; height: 24px; font-size: 0.625rem; }
    .size-sm { width: 32px; height: 32px; font-size: 0.75rem; }
    .size-md { width: 40px; height: 40px; font-size: 0.875rem; }
    .size-lg { width: 48px; height: 48px; font-size: 1rem; }
    .size-xl { width: 64px; height: 64px; font-size: 1.25rem; }

    /* Status indicator */
    .status-indicator {
      position: absolute;
      border: 2px solid #0f172a;
    }

    .status-xs { width: 8px; height: 8px; right: -2px; bottom: -2px; }
    .status-sm { width: 10px; height: 10px; right: -2px; bottom: -2px; }
    .status-md { width: 12px; height: 12px; right: -2px; bottom: -2px; }
    .status-lg { width: 14px; height: 14px; right: -2px; bottom: -2px; }
    .status-xl { width: 16px; height: 16px; right: -2px; bottom: -2px; }

    .status-online { background-color: #10b981; }
    .status-offline { background-color: #64748b; }
    .status-busy { background-color: #ef4444; }
    .status-away { background-color: #f59e0b; }
  `],
})
export class AvatarComponent {
  // Signal inputs
  src = input<string>('');
  name = input<string>('');
  size = input<AvatarSize>('md');
  status = input<AvatarStatus>(null);
  ring = input<boolean>(false);

  // Local state
  imageError = signal<boolean>(false);

  // Computed values
  initials = computed(() => {
    const nameValue = this.name();
    if (!nameValue) return '?';
    const parts = nameValue.trim().split(/\s+/);
    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase();
    }
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  });

  avatarClasses = computed(() => {
    const base = 'avatar-base rounded-full';
    const sizeClass = `size-${this.size()}`;
    const bgClass = this.src() && !this.imageError() ? '' : 'avatar-gradient';
    const ringClass = this.ring() ? 'avatar-ring' : '';

    return `${base} ${sizeClass} ${bgClass} ${ringClass}`;
  });

  statusClasses = computed(() => {
    const statusValue = this.status();
    if (!statusValue) return '';
    return `status-indicator rounded-full status-${this.size()} status-${statusValue}`;
  });

  onImageError(): void {
    this.imageError.set(true);
  }
}
