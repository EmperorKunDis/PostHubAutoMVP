import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

export type PhAvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
export type PhAvatarStatus = 'online' | 'offline' | 'busy' | 'away' | null;

@Component({
  selector: 'ph-avatar',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="relative inline-flex">
      <div [class]="avatarClasses">
        @if (src() && !imageError()) {
          <img
            [src]="src()"
            [alt]="name() || 'Avatar'"
            class="w-full h-full object-cover"
            (error)="onImageError()"
          />
        } @else {
          <span class="font-bold text-white">{{ initials }}</span>
        }
      </div>

      @if (status()) {
        <span [class]="statusClasses"></span>
      }

      @if (badge()) {
        <span class="absolute -top-1 -right-1 flex items-center justify-center min-w-[1.25rem] h-5 px-1 text-xs font-bold text-white bg-danger-500 rounded-full">
          {{ badge() }}
        </span>
      }
    </div>
  `,
  styles: [`
    :host { display: inline-flex; }

    .ph-avatar {
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      font-family: 'Manrope', sans-serif;
    }

    .ph-avatar-gradient {
      background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%);
    }

    .ph-avatar-ring {
      padding: 2px;
      background: linear-gradient(135deg, #8b5cf6, #3b82f6, #06b6d4, #10b981);
    }

    .ph-avatar-ring > img,
    .ph-avatar-ring > span {
      background: #0f172a;
      border-radius: inherit;
    }

    .size-xs { width: 24px; height: 24px; font-size: 0.625rem; }
    .size-sm { width: 32px; height: 32px; font-size: 0.75rem; }
    .size-md { width: 40px; height: 40px; font-size: 0.875rem; }
    .size-lg { width: 48px; height: 48px; font-size: 1rem; }
    .size-xl { width: 64px; height: 64px; font-size: 1.25rem; }
    .size-2xl { width: 80px; height: 80px; font-size: 1.5rem; }

    .status-indicator {
      position: absolute;
      border: 2px solid #0f172a;
      border-radius: 9999px;
    }

    .status-xs { width: 8px; height: 8px; right: -2px; bottom: -2px; }
    .status-sm { width: 10px; height: 10px; right: -2px; bottom: -2px; }
    .status-md { width: 12px; height: 12px; right: -2px; bottom: -2px; }
    .status-lg { width: 14px; height: 14px; right: -1px; bottom: -1px; }
    .status-xl { width: 16px; height: 16px; right: 0; bottom: 0; }
    .status-2xl { width: 18px; height: 18px; right: 1px; bottom: 1px; }

    .status-online { background-color: #10b981; }
    .status-offline { background-color: #64748b; }
    .status-busy { background-color: #ef4444; }
    .status-away { background-color: #f59e0b; }
  `],
})
export class PhAvatarComponent {
  src = input<string>();
  name = input<string>();
  size = input<PhAvatarSize>('md');
  status = input<PhAvatarStatus>(null);
  ring = input(false);
  badge = input<string | number>();
  square = input(false);

  imageError = signal(false);

  get initials(): string {
    const n = this.name();
    if (!n) return '?';
    const parts = n.trim().split(/\s+/);
    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase();
    }
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  get avatarClasses(): string {
    const s = this.size();
    const hasSrc = this.src() && !this.imageError();
    const hasRing = this.ring();
    const isSquare = this.square();

    const base = 'ph-avatar';
    const sizeClass = 'size-' + s;
    const bgClass = hasSrc ? '' : 'ph-avatar-gradient';
    const ringClass = hasRing ? 'ph-avatar-ring' : '';
    const shapeClass = isSquare ? 'rounded-xl' : 'rounded-full';

    return [base, sizeClass, bgClass, ringClass, shapeClass].filter(Boolean).join(' ');
  }

  get statusClasses(): string {
    const st = this.status();
    const s = this.size();
    if (!st) return '';
    return ['status-indicator', 'status-' + s, 'status-' + st].join(' ');
  }

  onImageError(): void {
    this.imageError.set(true);
  }
}
