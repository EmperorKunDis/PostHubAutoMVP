
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface TableColumn {
    key: string;
    label: string;
    sortable?: boolean;
    align?: 'left' | 'center' | 'right';
    width?: string;
    type?: 'text' | 'number' | 'date' | 'badge' | 'avatar' | 'actions' | 'custom';
}

@Component({
    selector: 'ph-table',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="overflow-hidden rounded-xl border border-slate-700/50 bg-slate-800/30 backdrop-blur-sm">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-slate-700/50">
          <thead class="bg-slate-800/80">
            <tr>
              @for (col of columns(); track col.key) {
                <th
                  scope="col"
                  class="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400 select-none"
                  [style.width]="col.width"
                  [class.text-left]="!col.align || col.align === 'left'"
                  [class.text-center]="col.align === 'center'"
                  [class.text-right]="col.align === 'right'"
                  [class.cursor-pointer]="col.sortable"
                  [ngClass]="{'hover:text-white': col.sortable}"
                  (click)="handleSort(col)"
                >
                  <div class="flex items-center gap-1"
                       [class.justify-start]="!col.align || col.align === 'left'"
                       [class.justify-center]="col.align === 'center'"
                       [class.justify-end]="col.align === 'right'"
                  >
                    {{ col.label }}
                    @if (col.sortable) {
                      <div class="flex flex-col">
                        <svg class="h-2 w-2 text-slate-600" [class.text-brand-blue]="sortColumn() === col.key && sortDirection() === 'asc'" viewBox="0 0 12 12" fill="currentColor"><path d="M6 2L10 6H2L6 2Z"/></svg>
                        <svg class="h-2 w-2 text-slate-600" [class.text-brand-blue]="sortColumn() === col.key && sortDirection() === 'desc'" viewBox="0 0 12 12" fill="currentColor"><path d="M6 10L2 6H10L6 10Z"/></svg>
                      </div>
                    }
                  </div>
                </th>
              }
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-700/50">
            @for (row of data(); track row.id) {
              <tr 
                class="hover:bg-slate-700/30 transition-colors"
                [class.cursor-pointer]="rowClickable()"
                (click)="handleRowClick(row)"
              >
                @for (col of columns(); track col.key) {
                  <td
                    class="px-6 py-4 whitespace-nowrap text-sm text-slate-300"
                    [class.text-left]="!col.align || col.align === 'left'"
                    [class.text-center]="col.align === 'center'"
                    [class.text-right]="col.align === 'right'"
                  >
                    <!-- Default Cell Rendering via Content Projection possibility or simple text -->
                    <!-- For advanced usage, users should probably allow templates. 
                         Here we support basic types or expect projections in cells if we were using a more complex grid. 
                         For simplicity, we render row[col.key] or look for a Projected Template in a real impl.
                         For this 'styled-only' base, ng-content is hard for rows.
                         We'll use a simple approach: render text.
                         For custom content, consumers might want to use the table structure directly and apply classes,
                         or we provide a ng-template input for specific cells.
                         Given the constraints, let's keep it simple text display or allow <ng-content> if they construct rows themselves?
                         Better: This component is a "dumb" table. 
                         Actually, for high flexibility, Angular tables often use ng-template for columns.
                         Let's assume simple rendering for now or provide slot-like behaviour if possible.
                         However, to robustly support "actions", "badges" etc from the input data (as suggested by the Type),
                         we can try safe access.
                    -->
                    
                    @if (col.type === 'actions') {
                      <div class="flex items-center gap-2 justify-end" role="group" (click)="$event.stopPropagation()" (keydown)="$event.stopPropagation()">
                         <!-- Placeholder for actions renderer, or utilize a scoped slot approach if we were passing templates. --> 
                         <!-- For now, we trust the parent to handle complex tables or we keep this basic. -->
                         <ng-container *ngTemplateOutlet="actionTemplate(); context: { $implicit: row }"></ng-container>
                      </div>
                    } @else {
                       {{ row[col.key] }}
                    }
                  </td>
                }
              </tr>
            }
            
            @if (data().length === 0) {
              <tr>
                <td [attr.colspan]="columns().length" class="px-6 py-12 text-center">
                  <ng-content select="[empty-state]"></ng-content>
                  @if (!hasEmptyStateContent) {
                    <p class="text-slate-500">No data available</p>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      
      <!-- Footer / Pagination Slot -->
      @if (showFooter()) {
        <div class="bg-slate-800/50 border-t border-slate-700/50 px-6 py-3">
          <ng-content select="[footer]"></ng-content>
        </div>
      }
    </div>
  `,
})
export class PhTableComponent {
    data = input.required<any[]>();
    columns = input.required<TableColumn[]>();
    rowClickable = input(false);
    sortColumn = input<string>();
    sortDirection = input<'asc' | 'desc'>('asc');
    showFooter = input(false);

    // To support actions, we'd need a TemplateRef input.
    // For standard usage without templates, this component is limited.
    // But let's add `actionTemplate` input for flexibility.
    actionTemplate = input<any>(null); // TemplateRef<any>

    sortChange = output<{ key: string, direction: 'asc' | 'desc' }>();
    rowClick = output<any>();

    hasEmptyStateContent = false; // logic to check projected content is hard in modern angular signals without ContentChild query.

    handleSort(col: TableColumn) {
        if (!col.sortable) return;

        const currentDir = this.sortColumn() === col.key ? this.sortDirection() : null;
        let nextDir: 'asc' | 'desc' = 'asc';

        if (currentDir === 'asc') nextDir = 'desc';
        else if (currentDir === 'desc') nextDir = 'asc';

        this.sortChange.emit({ key: col.key, direction: nextDir });
    }

    handleRowClick(row: any) {
        if (this.rowClickable()) {
            this.rowClick.emit(row);
        }
    }
}
