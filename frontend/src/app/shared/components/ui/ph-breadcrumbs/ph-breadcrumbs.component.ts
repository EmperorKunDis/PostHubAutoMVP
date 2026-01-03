
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

export interface BreadcrumbItem {
    label: string;
    link?: string | any[];
    icon?: string;
}

@Component({
    selector: 'ph-breadcrumbs',
    standalone: true,
    imports: [CommonModule, RouterLink],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <nav class="flex" aria-label="Breadcrumb">
      <ol class="flex items-center space-x-2">
        @for (item of items(); track item.label; let last = $last; let first = $first) {
          <li class="flex items-center">
            @if (!first) {
              <svg class="h-4 w-4 text-slate-500 mx-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            }
            
            @if (item.link && !last) {
              <a [routerLink]="item.link" class="flex items-center text-sm font-medium text-slate-400 hover:text-white transition-colors">
                @if (item.icon) {
                  <span [innerHTML]="item.icon" class="w-4 h-4 mr-1.5 opacity-75"></span>
                }
                {{ item.label }}
              </a>
            } @else {
              <span 
                class="flex items-center text-sm font-medium" 
                [class.text-white]="last"
                [class.text-slate-400]="!last"
                [attr.aria-current]="last ? 'page' : null"
              >
                @if (item.icon) {
                  <span [innerHTML]="item.icon" class="w-4 h-4 mr-1.5 opacity-75"></span>
                }
                {{ item.label }}
              </span>
            }
          </li>
        }
      </ol>
    </nav>
  `,
})
export class PhBreadcrumbsComponent {
    items = input.required<BreadcrumbItem[]>();
}
