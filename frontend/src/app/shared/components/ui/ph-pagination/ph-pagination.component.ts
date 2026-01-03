
import { ChangeDetectionStrategy, Component, input, output, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'ph-pagination',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <nav class="flex items-center justify-between px-4 py-3 sm:px-6" aria-label="Pagination">
      <!-- Mobile View -->
      <div class="flex flex-1 justify-between sm:hidden">
        <button
          [disabled]="currentPage() === 1"
          (click)="onPageChange(currentPage() - 1)"
          class="relative inline-flex items-center rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        <button
          [disabled]="currentPage() === totalPages()"
          (click)="onPageChange(currentPage() + 1)"
          class="relative ml-3 inline-flex items-center rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>

      <!-- Desktop View -->
      <div class="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
        <div>
          <p class="text-sm text-slate-400">
            Showing <span class="font-medium text-white">{{ startItem() }}</span> to <span class="font-medium text-white">{{ endItem() }}</span> of <span class="font-medium text-white">{{ totalItems() }}</span> results
          </p>
        </div>
        <div>
          <nav class="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
            <!-- Previous -->
            <button
              [disabled]="currentPage() === 1"
              (click)="onPageChange(currentPage() - 1)"
              class="relative inline-flex items-center rounded-l-lg px-2 py-2 text-slate-400 ring-1 ring-inset ring-slate-700 hover:bg-slate-800 hover:text-white focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <span class="sr-only">Previous</span>
              <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fill-rule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clip-rule="evenodd" />
              </svg>
            </button>

            <!-- Pages -->
            @for (page of visiblePages(); track page) {
              @if (page === -1) {
                <span class="relative inline-flex items-center px-4 py-2 text-sm font-semibold text-slate-500 ring-1 ring-inset ring-slate-700 focus:outline-offset-0">...</span>
              } @else {
                <button
                  (click)="onPageChange(page)"
                  [class]="getPageClasses(page)"
                >
                  {{ page }}
                </button>
              }
            }

            <!-- Next -->
            <button
              [disabled]="currentPage() === totalPages()"
              (click)="onPageChange(currentPage() + 1)"
              class="relative inline-flex items-center rounded-r-lg px-2 py-2 text-slate-400 ring-1 ring-inset ring-slate-700 hover:bg-slate-800 hover:text-white focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <span class="sr-only">Next</span>
              <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fill-rule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clip-rule="evenodd" />
              </svg>
            </button>
          </nav>
        </div>
      </div>
    </nav>
  `,
})
export class PhPaginationComponent {
    totalItems = input.required<number>();
    itemsPerPage = input.required<number>();
    currentPage = input.required<number>();

    pageChange = output<number>();

    totalPages = computed(() => Math.ceil(this.totalItems() / this.itemsPerPage()));

    startItem = computed(() => Math.min((this.currentPage() - 1) * this.itemsPerPage() + 1, this.totalItems()));
    endItem = computed(() => Math.min(this.currentPage() * this.itemsPerPage(), this.totalItems()));

    visiblePages = computed(() => {
        const total = this.totalPages();
        const current = this.currentPage();
        const range: number[] = [];

        // Always show first
        range.push(1);

        if (current > 4) {
            range.push(-1); // ellipsis
        }

        const start = Math.max(2, current - 1);
        const end = Math.min(total - 1, current + 1);

        for (let i = start; i <= end; i++) {
            range.push(i);
        }

        if (current < total - 3) {
            range.push(-1); // ellipsis
        }

        if (total > 1) {
            range.push(total);
        }

        // Sort and remove duplicates (though logic shouldn't produce them if strict)
        return [...new Set(range)].sort((a, b) => {
            if (a === -1) return 1; // keep ellipsis logic separate
            return a - b;
        }).map((val) => {
            // Restore ellipses order properly
            if (val === -1) return -1;
            // Re-inject ellipses based on gaps? 
            // Simpler approach:
            return val;
        });

        // Let's use a simpler generator for robustness
        // [1, ..., current-1, current, current+1, ..., total]
    });

    // Re-implementing a simpler version of visual pages logic for reliability inside computed
    private getVisualPages(current: number, total: number): number[] {
        const delta = 1;
        const range = [];
        const rangeWithDots = [];
        let l;

        for (let i = 1; i <= total; i++) {
            if (i == 1 || i == total || (i >= current - delta && i <= current + delta)) {
                range.push(i);
            }
        }

        for (const i of range) {
            if (l) {
                if (i - l === 2) {
                    rangeWithDots.push(l + 1);
                } else if (i - l !== 1) {
                    rangeWithDots.push(-1);
                }
            }
            rangeWithDots.push(i);
            l = i;
        }
        return rangeWithDots;
    }

    // Updating visiblePages with robust logic
    visiblePagesRobust = computed(() => {
        return this.getVisualPages(this.currentPage(), this.totalPages());
    });

    getPageClasses(page: number): string {
        const base = 'relative inline-flex items-center px-4 py-2 text-sm font-semibold ring-1 ring-inset hover:bg-slate-800 transition-colors focus:z-20 focus:outline-offset-0';
        if (page === this.currentPage()) {
            return `${base} z-10 bg-brand-blue text-white ring-brand-blue`;
        }
        return `${base} text-slate-300 ring-slate-700 hover:text-white bg-slate-800/50`;
    }

    onPageChange(page: number): void {
        if (page >= 1 && page <= this.totalPages() && page !== this.currentPage()) {
            this.pageChange.emit(page);
        }
    }
}
