
import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

export type PhChartType = 'line' | 'bar' | 'pie' | 'doughnut' | 'area';

@Component({
    selector: 'ph-chart',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="w-full h-full min-h-[300px] flex flex-col">
       @if (title()) {
         <div class="flex items-center justify-between mb-4">
            <h3 class="text-sm font-semibold text-slate-300">{{ title() }}</h3>
            <div class="flex gap-2">
               <!-- Legend mock -->
               @for (item of legendItems(); track item.label) {
                 <div class="flex items-center gap-1.5">
                   <span class="w-2.5 h-2.5 rounded-full" [style.background-color]="item.color"></span>
                   <span class="text-xs text-slate-400">{{ item.label }}</span>
                 </div>
               }
            </div>
         </div>
       }
       
       <div class="relative flex-1 bg-slate-800/20 rounded-xl border border-slate-700/50 p-4 flex items-end gap-2 overflow-hidden">
          <!-- Placeholder visual representation of a chart since we don't have Chart.js installed yet. 
               This ensures the component exists and occupies space correctly. -->
          
          @if (type() === 'bar') {
            @for (bar of mockData(); track $index) {
               <div 
                 class="flex-1 bg-brand-blue/80 hover:bg-brand-blue transition-all rounded-t-sm relative group"
                 [style.height.%]="bar"
               >
                 <!-- Tooltip -->
                 <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-slate-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                   Value: {{ bar }}
                 </div>
               </div>
            }
          } @else if (type() === 'line' || type() === 'area') {
              <!-- Simple SVG Line Chart Mock -->
              <svg class="absolute inset-0 w-full h-full p-4 overflow-visible" preserveAspectRatio="none">
                 <path 
                   d="M0 100 Q 50 10, 100 80 T 200 40 T 300 90 T 400 20" 
                   fill="none" 
                   stroke="#3b82f6" 
                   stroke-width="2" 
                   vector-effect="non-scaling-stroke"
                   class="drop-shadow-lg"
                 />
                 @if (type() === 'area') {
                    <path 
                   d="M0 100 Q 50 10, 100 80 T 200 40 T 300 90 T 400 20 V 100 H 0" 
                   fill="url(#gradient)" 
                   opacity="0.2"
                   vector-effect="non-scaling-stroke"
                 />
                 <defs>
                   <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.5"/>
                     <stop offset="100%" stop-color="#3b82f6" stop-opacity="0"/>
                   </linearGradient>
                 </defs>
                 }
              </svg>
              <!-- Grid lines -->
              <div class="absolute inset-0 flex flex-col justify-between pointer-events-none p-4 opacity-10">
                 <div class="border-b border-slate-400 w-full h-0"></div>
                 <div class="border-b border-slate-400 w-full h-0"></div>
                 <div class="border-b border-slate-400 w-full h-0"></div>
                 <div class="border-b border-slate-400 w-full h-0"></div>
                 <div class="border-b border-slate-400 w-full h-0"></div>
              </div>
          } @else {
             <div class="w-full h-full flex items-center justify-center text-slate-500 text-sm">
                Chart Type: {{ type() }} (Placeholder)
             </div>
          }
       </div>
    </div>
  `,
})
export class PhChartComponent {
    type = input<PhChartType>('bar');
    title = input<string>();
    data = input<any>(); // Placeholder for real data structure

    // Mocks for visual
    mockData = signal([30, 50, 20, 70, 40, 90, 60, 40, 80, 50]);
    legendItems = signal([
        { label: 'Dataset A', color: '#3b82f6' },
    ]);
}
