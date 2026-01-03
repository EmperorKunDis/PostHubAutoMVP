
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'ph-divider',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="relative py-4">
      <div class="absolute inset-0 flex items-center" aria-hidden="true">
        <div class="w-full border-t border-slate-700"></div>
      </div>
      @if (label()) {
        <div class="relative flex justify-center">
          <span class="bg-slate-900 px-3 text-sm text-slate-500">{{ label() }}</span>
        </div>
      }
    </div>
  `,
})
export class PhDividerComponent {
    label = input<string>();
}
