import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal,
  computed,
  effect,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ContentStore } from '../../../core/stores/content.store';
import { CompanyStore } from '../../../core/stores/company.store';
import { Topic, ContentStatus } from '../../../core/models';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { PhSkeletonComponent } from '../../../shared/components/ui/ph-skeleton/ph-skeleton.component';
import { PhEmptyStateComponent } from '../../../shared/components/patterns/ph-empty-state/ph-empty-state.component';
import { PhAlertComponent } from '../../../shared/components/ui/ph-alert/ph-alert.component';

@Component({
  selector: 'app-topic-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    StatusBadgeComponent,
    PhSkeletonComponent,
    PhEmptyStateComponent,
    PhAlertComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div class="flex items-center gap-4">
          <a
            routerLink="/app/content"
            class="p-2 text-secondary-400 hover:text-white hover:bg-secondary-700 rounded-lg transition-colors"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </a>
          <div>
            <h1 class="text-2xl font-bold text-white">Temata</h1>
            <p class="text-secondary-400 mt-1">
              Seznam temat pro generovani obsahu
            </p>
          </div>
        </div>

        <!-- Filters -->
        <div class="flex flex-wrap items-center gap-2">
          <!-- Month/Year Selector -->
          <div class="flex items-center gap-1 bg-secondary-800 border border-secondary-700 rounded-lg p-1">
            <button
              type="button"
              (click)="previousMonth()"
              class="p-2 text-secondary-400 hover:text-white hover:bg-secondary-700 rounded-lg transition-colors"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <span class="px-3 py-1 text-white text-sm font-medium min-w-[120px] text-center">
              {{ currentMonthLabel() }}
            </span>
            <button
              type="button"
              (click)="nextMonth()"
              class="p-2 text-secondary-400 hover:text-white hover:bg-secondary-700 rounded-lg transition-colors"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          <select
            [ngModel]="statusFilter()"
            (ngModelChange)="statusFilter.set($event); applyFilters()"
            class="px-3 py-2 bg-secondary-700 border border-secondary-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Vsechny statusy</option>
            <option value="pending_approval">Ke schvaleni</option>
            <option value="approved">Schvaleno</option>
            <option value="rejected">Zamitnuto</option>
          </select>

          <!-- Calendar View Link -->
          <a
            routerLink="/app/content"
            class="p-2 text-secondary-400 hover:text-white hover:bg-secondary-700 rounded-lg transition-colors"
            title="Zobrazit kalendar"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </a>
        </div>
      </div>

      <!-- Bulk Actions -->
      @if (selectedTopics().length > 0) {
        <div class="bg-primary-900/30 border border-primary-700/50 rounded-xl p-4 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <span class="text-primary-300 text-sm font-medium">
              Vybrano: {{ selectedTopics().length }} temat
            </span>
            <button
              type="button"
              (click)="clearSelection()"
              class="text-primary-400 hover:text-primary-300 text-sm underline"
            >
              Zrusit vyber
            </button>
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              (click)="bulkApprove()"
              [disabled]="bulkActionLoading()"
              class="px-4 py-2 bg-success-600 hover:bg-success-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              @if (bulkActionLoading()) {
                <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              }
              Schvalit vse
            </button>
            <button
              type="button"
              (click)="showBulkRejectModal.set(true)"
              [disabled]="bulkActionLoading()"
              class="px-4 py-2 bg-danger-600 hover:bg-danger-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              Zamitnout vse
            </button>
          </div>
        </div>
      }

      <!-- Error Alert -->
      @if (contentStore.error()) {
        <ph-alert type="error" [title]="'Chyba'">
          <div class="flex items-center justify-between">
            <span>{{ contentStore.error() }}</span>
            <button
              type="button"
              (click)="retry()"
              class="ml-4 px-3 py-1 bg-danger-600 hover:bg-danger-700 text-white text-sm rounded-lg transition-colors"
            >
              Zkusit znovu
            </button>
          </div>
        </ph-alert>
      }

      @if (contentStore.loading()) {
        <!-- Loading Skeletons -->
        <div class="space-y-4">
          @for (i of [1, 2, 3]; track i) {
            <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
              <div class="flex items-start gap-4">
                <ph-skeleton variant="rectangular" width="48px" height="48px" />
                <div class="flex-1 space-y-3">
                  <div class="flex items-center gap-2">
                    <ph-skeleton width="80px" height="20px" />
                    <ph-skeleton width="60px" height="16px" />
                  </div>
                  <ph-skeleton width="70%" height="24px" />
                  <ph-skeleton width="100%" height="16px" />
                  <ph-skeleton width="80%" height="16px" />
                </div>
              </div>
            </div>
          }
        </div>
      } @else if (filteredTopics().length === 0) {
        <ph-empty-state
          variant="card"
          size="lg"
          title="Zadna temata nenalezena"
          [description]="emptyStateMessage()"
          actionLabel="Zobrazit vsechna temata"
          (actionClick)="clearFilters()"
        />
      } @else {
        <!-- Select All -->
        <div class="flex items-center gap-3 px-2">
          <label class="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              [checked]="allSelected()"
              (change)="toggleSelectAll()"
              class="w-4 h-4 rounded border-secondary-600 bg-secondary-700 text-primary-600 focus:ring-primary-500 focus:ring-offset-secondary-800"
            />
            <span class="text-secondary-400 text-sm">
              Vybrat vse ({{ filteredTopics().length }})
            </span>
          </label>
        </div>

        <!-- Topics List -->
        <div class="space-y-4">
          @for (topic of filteredTopics(); track topic.id) {
            <div
              class="bg-secondary-800 rounded-xl border border-secondary-700 overflow-hidden hover:border-primary-500/50 transition-colors"
              [class.ring-2]="isSelected(topic.id)"
              [class.ring-primary-500]="isSelected(topic.id)"
            >
              <div class="flex items-start gap-4 p-6">
                <!-- Checkbox -->
                @if (topic.status === 'pending_approval') {
                  <label class="flex-shrink-0 mt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      [checked]="isSelected(topic.id)"
                      (change)="toggleSelection(topic.id)"
                      class="w-5 h-5 rounded border-secondary-600 bg-secondary-700 text-primary-600 focus:ring-primary-500 focus:ring-offset-secondary-800"
                    />
                  </label>
                }

                <!-- Persona Avatar -->
                @if (topic.persona) {
                  <div class="w-12 h-12 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                    @if (topic.persona.avatarUrl) {
                      <img
                        [src]="topic.persona.avatarUrl"
                        [alt]="topic.persona.name"
                        class="w-full h-full rounded-lg object-cover"
                      />
                    } @else {
                      <span class="text-white font-bold">
                        {{ topic.persona.name.charAt(0) }}
                      </span>
                    }
                  </div>
                }

                <a
                  [routerLink]="['/app/content/topics', topic.id]"
                  class="flex-1 min-w-0"
                >
                  <div class="flex items-center gap-2 mb-1">
                    <app-status-badge [status]="topic.status" />
                    <span class="text-secondary-400 text-sm">
                      {{ topic.month }}
                    </span>
                    @if (topic.persona) {
                      <span class="text-secondary-500 text-sm">
                        - {{ topic.persona.name }}
                      </span>
                    }
                  </div>
                  <h3 class="text-white font-semibold text-lg mb-1 hover:text-primary-400 transition-colors">
                    {{ topic.title }}
                  </h3>
                  <p class="text-secondary-400 text-sm line-clamp-2">
                    {{ topic.description }}
                  </p>

                  <!-- Keywords -->
                  @if (topic.keywords && topic.keywords.length > 0) {
                    <div class="flex flex-wrap gap-1 mt-2">
                      @for (keyword of topic.keywords.slice(0, 5); track keyword) {
                        <span class="px-2 py-0.5 bg-secondary-700 text-secondary-400 text-xs rounded">
                          {{ keyword }}
                        </span>
                      }
                      @if (topic.keywords.length > 5) {
                        <span class="text-secondary-500 text-xs">
                          +{{ topic.keywords.length - 5 }}
                        </span>
                      }
                    </div>
                  }
                </a>

                <!-- Quick Actions -->
                <div class="flex items-center gap-2 flex-shrink-0">
                  @if (topic.status === 'pending_approval') {
                    <button
                      type="button"
                      (click)="quickApprove(topic); $event.stopPropagation()"
                      class="p-2 text-success-400 hover:text-success-300 hover:bg-success-900/30 rounded-lg transition-colors"
                      title="Schvalit"
                    >
                      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      (click)="quickReject(topic); $event.stopPropagation()"
                      class="p-2 text-danger-400 hover:text-danger-300 hover:bg-danger-900/30 rounded-lg transition-colors"
                      title="Zamitnout"
                    >
                      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  }
                  <a
                    [routerLink]="['/app/content/topics', topic.id]"
                    class="p-2 text-secondary-400 hover:text-white hover:bg-secondary-700 rounded-lg transition-colors"
                  >
                    <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>

    <!-- Bulk Reject Modal -->
    @if (showBulkRejectModal()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
        <div class="bg-secondary-800 rounded-xl border border-secondary-700 w-full max-w-md p-6">
          <h3 class="text-xl font-bold text-white mb-4">Zamitnout vybrana temata</h3>
          <div class="mb-4">
            <label for="bulkRejectReason" class="block text-secondary-400 text-sm mb-2">Duvod zamitnuti (volitelne)</label>
            <textarea
              id="bulkRejectReason"
              [(ngModel)]="bulkRejectReason"
              rows="3"
              class="w-full px-3 py-2 bg-secondary-700 border border-secondary-600 rounded-lg text-white placeholder-secondary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Zadejte duvod zamitnuti..."
            ></textarea>
          </div>
          <div class="flex items-center justify-end gap-3">
            <button
              type="button"
              (click)="showBulkRejectModal.set(false)"
              class="px-4 py-2 text-secondary-400 hover:text-white text-sm font-medium rounded-lg transition-colors"
            >
              Zrusit
            </button>
            <button
              type="button"
              (click)="bulkReject()"
              [disabled]="bulkActionLoading()"
              class="px-4 py-2 bg-danger-600 hover:bg-danger-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              Zamitnout ({{ selectedTopics().length }})
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class TopicListComponent implements OnInit {
  contentStore = inject(ContentStore);
  companyStore = inject(CompanyStore);

  // Filter state
  statusFilter = signal<ContentStatus | ''>('');
  currentMonth = signal(new Date().toISOString().slice(0, 7));

  // Selection state
  selectedTopics = signal<string[]>([]);
  showBulkRejectModal = signal(false);
  bulkRejectReason = '';
  bulkActionLoading = signal(false);

  constructor() {
    effect(() => {
      const company = this.companyStore.currentCompany();
      if (company) {
        this.contentStore.loadTopics(company.id);
      }
    });
  }

  ngOnInit(): void {
    const company = this.companyStore.currentCompany();
    if (company) {
      this.contentStore.loadTopics(company.id);
    }
  }

  currentMonthLabel = computed(() => {
    const [year, month] = this.currentMonth().split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('cs-CZ', { month: 'long', year: 'numeric' });
  });

  filteredTopics = computed(() => {
    let topics = this.contentStore.topics();
    const status = this.statusFilter();
    const month = this.currentMonth();

    if (status) {
      topics = topics.filter((t) => t.status === status);
    }
    if (month) {
      topics = topics.filter((t) => t.month === month);
    }

    return topics;
  });

  emptyStateMessage = computed(() => {
    if (this.statusFilter() || this.currentMonth()) {
      return 'Pro zvolene filtry nebyly nalezeny zadne temata. Zkuste zmenit kriteria vyhledavani.';
    }
    return 'Pro tuto firmu zatim nebyla vygenerovana zadna temata.';
  });

  allSelected = computed(() => {
    const pendingTopics = this.filteredTopics().filter(
      (t) => t.status === 'pending_approval'
    );
    return (
      pendingTopics.length > 0 &&
      pendingTopics.every((t) => this.selectedTopics().includes(t.id))
    );
  });

  previousMonth(): void {
    const [year, month] = this.currentMonth().split('-').map(Number);
    const newDate = new Date(year, month - 2);
    this.currentMonth.set(newDate.toISOString().slice(0, 7));
    this.applyFilters();
  }

  nextMonth(): void {
    const [year, month] = this.currentMonth().split('-').map(Number);
    const newDate = new Date(year, month);
    this.currentMonth.set(newDate.toISOString().slice(0, 7));
    this.applyFilters();
  }

  applyFilters(): void {
    this.contentStore.setFilters({
      status: (this.statusFilter() as ContentStatus) || undefined,
      month: this.currentMonth() || undefined,
    });
    this.clearSelection();
  }

  clearFilters(): void {
    this.statusFilter.set('');
    this.currentMonth.set(new Date().toISOString().slice(0, 7));
    this.contentStore.setFilters({});
  }

  retry(): void {
    const company = this.companyStore.currentCompany();
    if (company) {
      this.contentStore.clearError();
      this.contentStore.loadTopics(company.id);
    }
  }

  // Selection methods
  isSelected(id: string): boolean {
    return this.selectedTopics().includes(id);
  }

  toggleSelection(id: string): void {
    const current = this.selectedTopics();
    if (current.includes(id)) {
      this.selectedTopics.set(current.filter((t) => t !== id));
    } else {
      this.selectedTopics.set([...current, id]);
    }
  }

  toggleSelectAll(): void {
    if (this.allSelected()) {
      this.clearSelection();
    } else {
      const pendingIds = this.filteredTopics()
        .filter((t) => t.status === 'pending_approval')
        .map((t) => t.id);
      this.selectedTopics.set(pendingIds);
    }
  }

  clearSelection(): void {
    this.selectedTopics.set([]);
  }

  // Quick actions
  async quickApprove(topic: Topic): Promise<void> {
    const company = this.companyStore.currentCompany();
    if (!company) return;

    try {
      await this.contentStore.approveTopic(company.id, topic.id);
    } catch {
      // Error handled by store
    }
  }

  async quickReject(topic: Topic): Promise<void> {
    const company = this.companyStore.currentCompany();
    if (!company) return;

    try {
      await this.contentStore.rejectTopic(company.id, topic.id);
    } catch {
      // Error handled by store
    }
  }

  // Bulk actions
  async bulkApprove(): Promise<void> {
    const company = this.companyStore.currentCompany();
    if (!company) return;

    this.bulkActionLoading.set(true);
    try {
      for (const id of this.selectedTopics()) {
        await this.contentStore.approveTopic(company.id, id);
      }
      this.clearSelection();
    } catch {
      // Error handled by store
    } finally {
      this.bulkActionLoading.set(false);
    }
  }

  async bulkReject(): Promise<void> {
    const company = this.companyStore.currentCompany();
    if (!company) return;

    this.bulkActionLoading.set(true);
    try {
      for (const id of this.selectedTopics()) {
        await this.contentStore.rejectTopic(company.id, id, this.bulkRejectReason);
      }
      this.clearSelection();
      this.showBulkRejectModal.set(false);
      this.bulkRejectReason = '';
    } catch {
      // Error handled by store
    } finally {
      this.bulkActionLoading.set(false);
    }
  }
}
