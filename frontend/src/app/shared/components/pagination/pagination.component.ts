import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="flex items-center justify-between" aria-label="Pagination">
      <!-- Mobile: Simple prev/next -->
      <div class="flex flex-1 justify-between sm:hidden">
        <button
          (click)="goToPage(currentPage() - 1)"
          [disabled]="currentPage() === 1"
          class="pagination-btn"
          [class.opacity-50]="currentPage() === 1"
          [class.cursor-not-allowed]="currentPage() === 1"
        >
          Previous
        </button>
        <span class="text-slate-400 text-sm self-center">
          {{ currentPage() }} / {{ totalPages() }}
        </span>
        <button
          (click)="goToPage(currentPage() + 1)"
          [disabled]="currentPage() === totalPages()"
          class="pagination-btn"
          [class.opacity-50]="currentPage() === totalPages()"
          [class.cursor-not-allowed]="currentPage() === totalPages()"
        >
          Next
        </button>
      </div>

      <!-- Desktop: Full pagination -->
      <div class="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
        <!-- Info -->
        <div class="text-sm text-slate-400">
          Showing <span class="font-medium text-white">{{ startItem() }}</span> -
          <span class="font-medium text-white">{{ endItem() }}</span> of
          <span class="font-medium text-white">{{ totalItems() }}</span> items
        </div>

        <!-- Page numbers -->
        <div class="flex items-center gap-1">
          <!-- Previous -->
          <button
            (click)="goToPage(currentPage() - 1)"
            [disabled]="currentPage() === 1"
            class="pagination-arrow"
            [class.opacity-50]="currentPage() === 1"
            [class.cursor-not-allowed]="currentPage() === 1"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <!-- Page numbers -->
          @for (page of visiblePages(); track $index) {
            @if (page === '...') {
              <span class="px-2 text-slate-500">...</span>
            } @else {
              <button
                (click)="goToPage(+page)"
                [ngClass]="getPageClasses(+page)"
              >
                {{ page }}
              </button>
            }
          }

          <!-- Next -->
          <button
            (click)="goToPage(currentPage() + 1)"
            [disabled]="currentPage() === totalPages()"
            class="pagination-arrow"
            [class.opacity-50]="currentPage() === totalPages()"
            [class.cursor-not-allowed]="currentPage() === totalPages()"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .pagination-btn {
      @apply px-4 py-2 text-sm font-medium text-slate-300 bg-slate-800/50 border border-slate-700/50 rounded-lg hover:bg-slate-700/50 hover:text-white transition-colors;
    }

    .pagination-arrow {
      @apply p-2 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-lg transition-colors;
    }

    .pagination-page {
      @apply w-10 h-10 flex items-center justify-center text-sm font-medium rounded-lg transition-colors;
    }

    .pagination-page-default {
      @apply text-slate-400 hover:text-white hover:bg-slate-800/50;
    }

    .pagination-page-active {
      @apply text-white bg-blue-600 hover:bg-blue-700;
    }
  `],
})
export class PaginationComponent {
  // Signal inputs
  currentPage = input<number>(1);
  totalPages = input<number>(1);
  pageSize = input<number>(10);
  totalItems = input<number>(0);
  siblingsCount = input<number>(1);

  // Signal outputs
  pageChange = output<number>();

  // Computed values
  startItem = computed(() => {
    return (this.currentPage() - 1) * this.pageSize() + 1;
  });

  endItem = computed(() => {
    return Math.min(this.currentPage() * this.pageSize(), this.totalItems());
  });

  visiblePages = computed(() => {
    const pages: (string | number)[] = [];
    const total = this.totalPages();
    const current = this.currentPage();
    const siblings = this.siblingsCount();

    // Always show first page
    pages.push(1);

    // Calculate range around current page
    const leftSibling = Math.max(2, current - siblings);
    const rightSibling = Math.min(total - 1, current + siblings);

    // Add ellipsis after first page if needed
    if (leftSibling > 2) {
      pages.push('...');
    }

    // Add pages around current
    for (let i = leftSibling; i <= rightSibling; i++) {
      if (i !== 1 && i !== total) {
        pages.push(i);
      }
    }

    // Add ellipsis before last page if needed
    if (rightSibling < total - 1) {
      pages.push('...');
    }

    // Always show last page if more than 1 page
    if (total > 1) {
      pages.push(total);
    }

    return pages;
  });

  getPageClasses(page: number): string {
    const base = 'pagination-page';
    const variant =
      page === this.currentPage()
        ? 'pagination-page-active'
        : 'pagination-page-default';
    return `${base} ${variant}`;
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages() && page !== this.currentPage()) {
      this.pageChange.emit(page);
    }
  }
}
