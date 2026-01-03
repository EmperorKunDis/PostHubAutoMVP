import { Directive, ElementRef, HostListener, Renderer2, OnDestroy, inject, input } from '@angular/core';

@Directive({
    selector: '[appTooltip]',
    standalone: true
})
export class PhTooltipDirective implements OnDestroy {
    // Signal inputs
    readonly tooltipText = input<string>('', { alias: 'appTooltip' });

    // Inject dependencies
    private readonly el = inject(ElementRef);
    private readonly renderer = inject(Renderer2);

    private tooltipElement: HTMLElement | null = null;
    private delayTimeout: ReturnType<typeof setTimeout> | null = null;

    @HostListener('mouseenter') onMouseEnter(): void {
        if (!this.tooltipText()) return;
        this.delayTimeout = setTimeout(() => {
            this.show();
        }, 300); // 300ms delay
    }

    @HostListener('mouseleave') onMouseLeave(): void {
        if (this.delayTimeout) {
            clearTimeout(this.delayTimeout);
            this.delayTimeout = null;
        }
        this.hide();
    }

    ngOnDestroy() {
        this.hide();
    }

    show() {
        if (this.tooltipElement) return;

        this.tooltipElement = this.renderer.createElement('div');
        this.renderer.appendChild(document.body, this.tooltipElement);
        this.renderer.addClass(this.tooltipElement, 'ph-tooltip');

        // Add Classes
        const classes = ['absolute', 'z-[200]', 'px-2.5', 'py-1.5', 'text-xs', 'font-medium', 'text-white', 'bg-slate-800', 'rounded-lg', 'shadow-xl', 'border', 'border-slate-700', 'pointer-events-none', 'whitespace-nowrap', 'animate-fade-in'];
        classes.forEach(c => this.renderer.addClass(this.tooltipElement, c));

        this.renderer.setProperty(this.tooltipElement, 'textContent', this.tooltipText());

        // Positioning
        const hostPos = this.el.nativeElement.getBoundingClientRect();
        const tooltipPos = this.tooltipElement!.getBoundingClientRect();

        const top = hostPos.top - tooltipPos.height - 8;
        const left = hostPos.left + (hostPos.width - tooltipPos.width) / 2;

        this.renderer.setStyle(this.tooltipElement, 'top', `${top + window.scrollY}px`);
        this.renderer.setStyle(this.tooltipElement, 'left', `${left + window.scrollX}px`);
    }

    hide() {
        if (this.tooltipElement) {
            this.renderer.removeChild(document.body, this.tooltipElement);
            this.tooltipElement = null;
        }
    }
}
