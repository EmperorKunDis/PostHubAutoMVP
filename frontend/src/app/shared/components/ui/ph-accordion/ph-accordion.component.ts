import { ChangeDetectionStrategy, Component, input, signal, output } from '@angular/core';
import { CommonModule } from '@angular/common';

// Note: The directive pattern is deprecated in favor of the component pattern below.
// PhAccordionItemDirective is removed and replaced with PhAccordionItemComponent which uses signals.

@Component({
    selector: 'ph-accordion',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="flex flex-col gap-3">
      <ng-content select="ph-accordion-item"></ng-content>
      
      <!-- 
         Note: Content projection with structural logic is complex in simple projection.
         For a robust reusable accordion, we often use a compound component pattern.
         Since angular signals/contentChildren content query capabilities are evolving,
         we will use a simpler approach: define the items as data input OR 
         use a collapsible component that is just one item, and stack them manually in consumer.
         
         Catalog 13.8 says "Accordion: Collapsible sections".
         
         Let's build a single "PhAccordionItem" component that can be stacked. 
         A parent "PhAccordion" is optional unless we need "only one open at a time" logic.
         
         Let's stick to the "PhAccordion" wrapping "PhAccordionItem" pattern.
         Actually, to keep it simple and stateless (or signal based), 
         let's make a component that renders a list of items passed as input, 
         OR just a single collapsible "panel" that users stack. The latter is more flexible.
         
         Let's implement 'PhAccordionComponent' as a container, 
         and 'PhAccordionItemComponent' as the child.
      -->
    </div>
  `
})
export class PhAccordionContainerComponent {
    // Placeholder if we strictly needed a container.
    // Ideally we just make PhAccordionItem standalone and usable in a stack.
}

@Component({
    selector: 'ph-accordion-item',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="rounded-xl border border-slate-700 bg-slate-800/30 overflow-hidden transition-all duration-300" [class.border-brand-blue_50]="isOpen()">
      <button
        type="button"
        class="flex w-full items-center justify-between px-5 py-4 text-left font-medium text-slate-200 hover:bg-slate-800/50 hover:text-white transition-colors focus:outline-none"
        [disabled]="disabled()"
        (click)="toggle()"
      >
        <span class="flex items-center gap-3">
          @if (icon()) {
            <span [innerHTML]="icon()" class="w-5 h-5 text-slate-400"></span>
          }
          <span>{{ title() }}</span>
        </span>
        <span class="ml-6 flex h-7 w-7 items-center justify-center rounded-full bg-slate-800/50 text-slate-400 transition-transform duration-300" [class.rotate-180]="isOpen()">
          <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clip-rule="evenodd" />
          </svg>
        </span>
      </button>
      
      <div
        class="overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out"
        [style.max-height]="isOpen() ? '500px' : '0'"
        [style.opacity]="isOpen() ? '1' : '0'"
      >
        <div class="px-5 pb-5 pt-0 text-sm text-slate-400">
          <ng-content></ng-content>
        </div>
      </div>
    </div>
  `
})
export class PhAccordionItemComponent {
    // Signal inputs
    readonly title = input.required<string>();
    readonly icon = input<string>();
    readonly disabled = input<boolean>(false);

    // Signal outputs
    readonly openChange = output<boolean>();

    // Internal state
    readonly isOpen = signal(false);

    toggle(): void {
        if (this.disabled()) return;
        this.isOpen.update(v => !v);
        this.openChange.emit(this.isOpen());
    }
}

// To satisfy the "Accordion" requirement as a group, we can export just the Item, 
// or export a component that manages a list. 
// For maximum flexibility in the design system, unrelated collapsible panels are often better.
// But we'll export PhAccordionItemComponent as the main export.
export const PhAccordion = PhAccordionItemComponent; 
