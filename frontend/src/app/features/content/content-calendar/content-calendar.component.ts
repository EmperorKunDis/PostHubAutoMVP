import { ChangeDetectionStrategy, Component, inject, OnInit, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ContentStore } from '../../../core/stores/content.store';
import { CompanyStore } from '../../../core/stores/company.store';
import { CalendarEvent } from '../../../core/models';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-content-calendar',
  standalone: true,
  imports: [CommonModule, RouterModule, LoadingSpinnerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-white">Kalendář obsahu</h1>
          <p class="text-secondary-400 mt-1">
            @if (companyStore.currentCompany()) {
              Obsah pro {{ companyStore.currentCompany()?.name }}
            } @else {
              Vyberte firmu pro zobrazení obsahu
            }
          </p>
        </div>

        <!-- Quick Links -->
        <div class="flex items-center gap-2">
          <a
            routerLink="topics"
            class="px-4 py-2 bg-secondary-700 hover:bg-secondary-600 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Témata
          </a>
          <a
            routerLink="blog-posts"
            class="px-4 py-2 bg-secondary-700 hover:bg-secondary-600 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Blog posty
          </a>
          <a
            routerLink="social-posts"
            class="px-4 py-2 bg-secondary-700 hover:bg-secondary-600 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Social posty
          </a>
        </div>
      </div>

      @if (!companyStore.currentCompany()) {
        <div class="bg-secondary-800 rounded-xl p-12 border border-secondary-700 text-center">
          <div class="w-16 h-16 bg-secondary-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-secondary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 class="text-white font-semibold text-lg mb-2">Vyberte firmu</h3>
          <p class="text-secondary-400">
            Pro zobrazení kalendáře nejprve vyberte firmu v horním menu.
          </p>
        </div>
      } @else {
        <!-- Month Navigation -->
        <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-4">
          <div class="flex items-center justify-between">
            <button
              (click)="previousMonth()"
              class="p-2 text-secondary-400 hover:text-white hover:bg-secondary-700 rounded-lg transition-colors"
            >
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <h2 class="text-xl font-bold text-white">
              {{ currentMonthLabel }}
            </h2>

            <button
              (click)="nextMonth()"
              class="p-2 text-secondary-400 hover:text-white hover:bg-secondary-700 rounded-lg transition-colors"
            >
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        @if (contentStore.loading()) {
          <app-loading-spinner message="Načítám kalendář..." />
        } @else {
          <!-- Stats -->
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-4">
              <p class="text-secondary-400 text-sm">Témata</p>
              <p class="text-2xl font-bold text-white mt-1">{{ getTypeCount('topic') }}</p>
            </div>
            <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-4">
              <p class="text-secondary-400 text-sm">Blog posty</p>
              <p class="text-2xl font-bold text-white mt-1">{{ getTypeCount('blog_post') }}</p>
            </div>
            <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-4">
              <p class="text-secondary-400 text-sm">Social posty</p>
              <p class="text-2xl font-bold text-white mt-1">{{ getTypeCount('social_post') }}</p>
            </div>
            <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-4">
              <p class="text-secondary-400 text-sm">Ke schválení</p>
              <p class="text-2xl font-bold text-warning-400 mt-1">{{ getPendingCount() }}</p>
            </div>
          </div>

          <!-- Calendar Grid -->
          <div class="bg-secondary-800 rounded-xl border border-secondary-700 overflow-hidden">
            <!-- Day Headers -->
            <div class="grid grid-cols-7 bg-secondary-900">
              @for (day of weekDays; track day) {
                <div class="p-3 text-center text-secondary-400 text-sm font-medium">
                  {{ day }}
                </div>
              }
            </div>

            <!-- Calendar Days -->
            <div class="grid grid-cols-7">
              @for (day of calendarDays(); track day.date) {
                <div
                  class="min-h-[100px] p-2 border-t border-r border-secondary-700"
                  [ngClass]="{
                    'bg-secondary-800/50': day.isCurrentMonth,
                    'bg-secondary-900/50': !day.isCurrentMonth,
                    'ring-2 ring-primary-500 ring-inset': day.isToday
                  }"
                >
                  <div class="text-right mb-1">
                    <span
                      class="text-sm"
                      [ngClass]="{
                        'text-white font-medium': day.isCurrentMonth,
                        'text-secondary-500': !day.isCurrentMonth,
                        'bg-primary-600 text-white px-2 py-0.5 rounded-full': day.isToday
                      }"
                    >
                      {{ day.dayNumber }}
                    </span>
                  </div>

                  <!-- Events -->
                  <div class="space-y-1">
                    @for (event of day.events.slice(0, 3); track event.id) {
                      <a
                        [routerLink]="getEventLink(event)"
                        class="block text-xs px-2 py-1 rounded truncate"
                        [ngClass]="getEventClasses(event)"
                      >
                        {{ event.title }}
                      </a>
                    }
                    @if (day.events.length > 3) {
                      <div class="text-xs text-secondary-400 px-2">
                        +{{ day.events.length - 3 }} další
                      </div>
                    }
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- Legend -->
          <div class="flex items-center gap-6 justify-center">
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded bg-primary-600/30"></span>
              <span class="text-secondary-400 text-sm">Téma</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded bg-purple-600/30"></span>
              <span class="text-secondary-400 text-sm">Blog post</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded bg-success-600/30"></span>
              <span class="text-secondary-400 text-sm">Social post</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded border-2 border-warning-400"></span>
              <span class="text-secondary-400 text-sm">Ke schválení</span>
            </div>
          </div>
        }
      }
    </div>
  `,
})
export class ContentCalendarComponent implements OnInit {
  contentStore = inject(ContentStore);
  companyStore = inject(CompanyStore);

  currentMonth = signal(new Date().toISOString().slice(0, 7));
  weekDays = ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'];

  constructor() {
    effect(() => {
      const company = this.companyStore.currentCompany();
      if (company) {
        this.contentStore.loadCalendar(company.id, this.currentMonth());
      }
    });
  }

  ngOnInit(): void {
    const company = this.companyStore.currentCompany();
    if (company) {
      this.contentStore.loadCalendar(company.id, this.currentMonth());
    }
  }

  get currentMonthLabel(): string {
    const [year, month] = this.currentMonth().split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('cs-CZ', { month: 'long', year: 'numeric' });
  }

  calendarDays = computed(() => {
    const [year, month] = this.currentMonth().split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const today = new Date();

    const days: Array<{
      date: string;
      dayNumber: number;
      isCurrentMonth: boolean;
      isToday: boolean;
      events: CalendarEvent[];
    }> = [];

    // Get start of week (Monday)
    const startDate = new Date(firstDay);
    const dayOfWeek = startDate.getDay() || 7;
    startDate.setDate(startDate.getDate() - dayOfWeek + 1);

    // Generate 6 weeks of days
    for (let i = 0; i < 42; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);

      const dateStr = currentDate.toISOString().slice(0, 10);
      const events = this.contentStore.calendarEvents().filter(
        (e) => e.date.slice(0, 10) === dateStr
      );

      days.push({
        date: dateStr,
        dayNumber: currentDate.getDate(),
        isCurrentMonth: currentDate.getMonth() === month - 1,
        isToday:
          currentDate.getDate() === today.getDate() &&
          currentDate.getMonth() === today.getMonth() &&
          currentDate.getFullYear() === today.getFullYear(),
        events,
      });
    }

    return days;
  });

  previousMonth(): void {
    const [year, month] = this.currentMonth().split('-').map(Number);
    const newDate = new Date(year, month - 2);
    this.currentMonth.set(newDate.toISOString().slice(0, 7));
    this.loadCalendar();
  }

  nextMonth(): void {
    const [year, month] = this.currentMonth().split('-').map(Number);
    const newDate = new Date(year, month);
    this.currentMonth.set(newDate.toISOString().slice(0, 7));
    this.loadCalendar();
  }

  private loadCalendar(): void {
    const company = this.companyStore.currentCompany();
    if (company) {
      this.contentStore.loadCalendar(company.id, this.currentMonth());
    }
  }

  getTypeCount(type: 'topic' | 'blog_post' | 'social_post'): number {
    return this.contentStore.calendarEvents().filter((e) => e.type === type).length;
  }

  getPendingCount(): number {
    return this.contentStore.calendarEvents().filter(
      (e) => e.status === 'pending_approval'
    ).length;
  }

  getEventLink(event: CalendarEvent): string[] {
    switch (event.type) {
      case 'topic':
        return ['/content/topics', event.id];
      case 'blog_post':
        return ['/content/blog-posts', event.id];
      case 'social_post':
        return ['/content/social-posts', event.id];
      default:
        return ['/content'];
    }
  }

  getEventClasses(event: CalendarEvent): string {
    const baseClasses: Record<string, string> = {
      topic: 'bg-primary-600/30 text-primary-300',
      blog_post: 'bg-purple-600/30 text-purple-300',
      social_post: 'bg-success-600/30 text-success-300',
    };

    let classes = baseClasses[event.type] || 'bg-secondary-700 text-secondary-300';

    if (event.status === 'pending_approval') {
      classes += ' border border-warning-400';
    }

    return classes;
  }
}
