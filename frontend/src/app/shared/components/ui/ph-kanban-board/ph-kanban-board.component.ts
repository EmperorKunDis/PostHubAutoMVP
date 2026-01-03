
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface PhKanbanCard {
    id: string;
    title: string;
    type?: string;
    date?: string;
    assigneeAvatar?: string;
}

export interface PhKanbanColumn {
    id: string;
    title: string;
    cards: PhKanbanCard[];
}

@Component({
    selector: 'ph-kanban-board',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="flex h-full gap-6 overflow-x-auto pb-4">
      @for (column of columns(); track column.id) {
        <div class="w-80 flex-shrink-0 flex flex-col bg-slate-900/50 rounded-xl border border-slate-700/50 h-full max-h-full">
          <!-- Header -->
          <div class="p-4 flex items-center justify-between border-b border-slate-700/50">
             <div class="flex items-center gap-2">
               <h3 class="font-semibold text-slate-200">{{ column.title }}</h3>
               <span class="px-2 py-0.5 rounded-full bg-slate-800 text-xs text-slate-400 font-medium">{{ column.cards.length }}</span>
             </div>
             <button class="text-slate-500 hover:text-white">
               <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>
             </button>
          </div>

          <!-- Cards Area (Droppable) -->
          <div class="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
             @for (card of column.cards; track card.id) {
               <div
                 class="group bg-slate-800 p-3 rounded-lg border border-slate-700 shadow-sm cursor-grab active:cursor-grabbing hover:border-brand-blue/50 hover:shadow-brand-blue/10 transition-all"
                 tabindex="0"
                 role="button"
                 (click)="cardClick.emit(card)"
                 (keydown.enter)="cardClick.emit(card)"
                 (keydown.space)="cardClick.emit(card)"
               >
                 <div class="flex items-start justify-between mb-2">
                    @if (card.type) {
                      <span class="text-[10px] uppercase font-bold tracking-wider text-brand-blue px-1.5 py-0.5 bg-brand-blue/10 rounded">{{ card.type }}</span>
                    }
                    <button class="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-white transition-opacity">
                      <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                    </button>
                 </div>
                 
                 <h4 class="text-sm font-medium text-white mb-3">{{ card.title }}</h4>
                 
                 <div class="flex items-center justify-between mt-2">
                    <div class="flex items-center gap-2 text-xs text-slate-500">
                      <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      <span>{{ card.date }}</span>
                    </div>
                    @if (card.assigneeAvatar) {
                      <img [src]="card.assigneeAvatar" class="w-6 h-6 rounded-full border border-slate-600" alt="Avatar">
                    } @else {
                       <div class="w-6 h-6 rounded-full bg-slate-700 border border-slate-600"></div>
                    }
                 </div>
               </div>
             }
             
             <!-- Add Button -->
             <button class="w-full py-2 border border-dashed border-slate-700 rounded-lg text-slate-500 hover:text-white hover:border-slate-500 text-sm transition-colors flex items-center justify-center gap-2">
               <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></svg>
               Add Item
             </button>
          </div>
        </div>
      }
      
      <!-- New Column Ghost -->
      <button class="w-80 flex-shrink-0 h-12 flex items-center justify-center rounded-xl border border-dashed border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors">
        + Add Column
      </button>
    </div>
  `,
    styles: [`
    .custom-scrollbar::-webkit-scrollbar { width: 4px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #475569; }
  `]
})
export class PhKanbanBoardComponent {
    columns = input.required<PhKanbanColumn[]>();

    cardClick = output<PhKanbanCard>();
}
