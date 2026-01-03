
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'ph-tour-step',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="relative w-80 bg-white rounded-xl shadow-2xl p-4 overflow-hidden animate-pop-in">
      <!-- Arrow (Static approximation, real tour libs position this dynamically) -->
      <div 
        class="absolute w-4 h-4 bg-white rotate-45 transform"
        [ngClass]="getArrowClasses()"
      ></div>

      <div class="relative z-10">
        <div class="flex justify-between items-start mb-2">
           <h3 class="font-bold text-slate-800 text-lg">{{ title() }}</h3>
           <button (click)="skip.emit()" class="text-xs text-slate-400 hover:text-slate-600 font-medium p-1">
             Skip
           </button>
        </div>
        
        <p class="text-sm text-slate-600 mb-4 leading-relaxed">
          <ng-content></ng-content>
        </p>
        
        <div class="flex items-center justify-between mt-2">
          <div class="flex space-x-1">
            @for (i of stepsArray(); track i) {
              <div 
                class="w-1.5 h-1.5 rounded-full transition-colors"
                [class.bg-brand-blue]="currentStep() === i + 1"
                [class.bg-slate-200]="currentStep() !== i + 1"
              ></div>
            }
          </div>
          
          <div class="flex items-center gap-2">
            @if (currentStep() > 1) {
              <button 
                (click)="back.emit()"
                class="px-3 py-1.5 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
              >
                Back
              </button>
            }
            <button 
              (click)="next.emit()"
              class="px-4 py-1.5 text-sm font-semibold bg-brand-blue text-white rounded-lg hover:bg-brand-blue/90 shadow-lg shadow-brand-blue/30 transition-all hover:scale-105"
            >
              {{ isLast() ? 'Finish' : 'Next' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .animate-pop-in { animation: popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
    @keyframes popIn { from { transform: scale(0.95) translateY(10px); opacity: 0; } to { transform: scale(1) translateY(0); opacity: 1; } }
  `]
})
export class PhTourStepComponent {
    title = input.required<string>();
    currentStep = input(1);
    totalSteps = input(1);
    placement = input<'top' | 'bottom' | 'left' | 'right'>('bottom');

    next = output<void>();
    back = output<void>();
    skip = output<void>();

    isLast() {
        return this.currentStep() === this.totalSteps();
    }

    stepsArray() {
        return Array(this.totalSteps()).fill(0).map((x, i) => i);
    }

    getArrowClasses() {
        // Basic logical positioning. Real "tour" engines like Shepherd.js handle this math.
        switch (this.placement()) {
            case 'bottom': return '-top-2 left-1/2 -ml-2'; // Arrow on top pointing up
            case 'top': return '-bottom-2 left-1/2 -ml-2';
            case 'right': return '-left-2 top-1/2 -mt-2';
            case 'left': return '-right-2 top-1/2 -mt-2';
        }
    }
}
