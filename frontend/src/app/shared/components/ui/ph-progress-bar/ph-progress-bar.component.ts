
import { ChangeDetectionStrategy, Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'ph-progress-bar',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="w-full">
      @if (showLabel()) {
        <div class="flex justify-between mb-1.5">
          <span class="text-xs font-medium text-slate-400">{{ label() }}</span>
          <span class="text-xs font-medium text-slate-300">{{ safeValue() }}%</span>
        </div>
      }
      
      <div class="w-full bg-slate-800 rounded-full overflow-hidden" [ngClass]="getHeightClass()">
        <div
          class="bg-brand-blue transition-all duration-500 ease-out flex items-center justify-center relative overflow-hidden"
          [style.width.%]="safeValue()"
          [class.animate-pulse]="animated()"
          [ngClass]="getHeightClass()"
        >
          @if (striped()) {
             <div class="absolute inset-0 w-full h-full bg-[linear-gradient(45deg,rgba(255,255,255,.15)_25%,transparent_25%,transparent_50%,rgba(255,255,255,.15)_50%,rgba(255,255,255,.15)_75%,transparent_75%,transparent)] bg-[length:1rem_1rem]"></div>
          }
        </div>
      </div>
      
      @if (status()) {
        <p class="mt-1.5 text-xs text-slate-500">{{ status() }}</p>
      }
    </div>
  `,
})
export class PhProgressBarComponent {
    value = input.required<number>();
    max = input(100);
    label = input<string>();
    status = input<string>();
    showLabel = input(true);
    size = input<'sm' | 'md' | 'lg'>('md');
    animated = input(false);
    striped = input(false);

    safeValue = computed(() => {
        const v = Math.min(Math.max(0, this.value()), this.max());
        return Math.round((v / this.max()) * 100);
    });

    getHeightClass(): string {
        const map = {
            sm: 'h-1.5',
            md: 'h-2.5',
            lg: 'h-4',
        };
        return map[this.size()];
    }
}
