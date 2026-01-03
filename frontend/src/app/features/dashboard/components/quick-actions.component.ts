import { ChangeDetectionStrategy, Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthStore } from '../../../core/stores/auth.store';
import { GlassCardComponent } from '../../../shared/components/glass-card/glass-card.component';

interface QuickAction {
  label: string;
  description: string;
  icon: string;
  color: 'blue' | 'purple' | 'emerald' | 'amber' | 'cyan';
  route: string;
  roles?: string[];
}

@Component({
  selector: 'app-quick-actions',
  standalone: true,
  imports: [CommonModule, RouterModule, GlassCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <h3 class="text-lg font-semibold text-white mb-4">Rychlé akce</h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        @for (action of filteredActions(); track action.label) {
          <a
            [routerLink]="action.route"
            class="group block h-full"
          >
            <app-glass-card variant="hover" padding="md" class="h-full">
              <div class="flex items-center gap-4 h-full">
                <div
                  class="w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
                  [ngClass]="getIconBgClass(action.color)"
                >
                  @switch (action.icon) {
                    @case ('topic') {
                      <svg [ngClass]="getIconClass(action.color)" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                    }
                    @case ('blog') {
                      <svg [ngClass]="getIconClass(action.color)" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    }
                    @case ('calendar') {
                      <svg [ngClass]="getIconClass(action.color)" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    }
                    @case ('ai') {
                      <svg [ngClass]="getIconClass(action.color)" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    }
                  }
                </div>
                <div class="flex-1 min-w-0">
                  <h4 class="text-sm font-semibold text-white group-hover:text-blue-400 transition-colors">
                    {{ action.label }}
                  </h4>
                  <p class="text-xs text-slate-400 mt-0.5">{{ action.description }}</p>
                </div>
              </div>
            </app-glass-card>
          </a>
        }
      </div>
    </div>
  `,
})
export class QuickActionsComponent {
  private authStore = inject(AuthStore);

  private readonly actions: QuickAction[] = [
    {
      label: 'Nove tema',
      description: 'Vytvorit tema pro obsah',
      icon: 'topic',
      color: 'blue',
      route: '/app/content/topics/new',
    },
    {
      label: 'Novy blog',
      description: 'Napsat blog clanek',
      icon: 'blog',
      color: 'purple',
      route: '/app/content/blog-posts/new',
    },
    {
      label: 'Kalendar',
      description: 'Zobrazit plan publikaci',
      icon: 'calendar',
      color: 'cyan',
      route: '/app/content',
    },
    {
      label: 'AI Generovani',
      description: 'Nechat AI vytvorit obsah',
      icon: 'ai',
      color: 'amber',
      route: '/app/content/generate',
      roles: ['supervisor', 'marketer'],
    },
  ];

  filteredActions = computed(() => {
    const userRole = this.authStore.userRole();
    return this.actions.filter(
      (action) => !action.roles || (userRole && action.roles.includes(userRole))
    );
  });

  getIconBgClass(color: QuickAction['color']): string {
    const classes: Record<QuickAction['color'], string> = {
      blue: 'bg-blue-500/20',
      purple: 'bg-purple-500/20',
      amber: 'bg-amber-500/20',
      emerald: 'bg-emerald-500/20',
      cyan: 'bg-cyan-500/20',
    };
    return classes[color];
  }

  getIconClass(color: QuickAction['color']): string {
    const classes: Record<QuickAction['color'], string> = {
      blue: 'text-blue-400',
      purple: 'text-purple-400',
      amber: 'text-amber-400',
      emerald: 'text-emerald-400',
      cyan: 'text-cyan-400',
    };
    return classes[color];
  }
}
