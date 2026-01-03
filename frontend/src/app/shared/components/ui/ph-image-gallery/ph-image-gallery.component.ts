
import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface PhGalleryImage {
    src: string;
    alt?: string;
    caption?: string;
    thumbnail?: string;
}

@Component({
    selector: 'ph-image-gallery',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <!-- Grid Layout -->
    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      @for (img of images(); track $index) {
        <div
          class="group relative aspect-square rounded-xl overflow-hidden cursor-pointer bg-slate-800 border border-slate-700"
          tabindex="0"
          role="button"
          (click)="openLightbox($index)"
          (keydown.enter)="openLightbox($index)"
          (keydown.space)="openLightbox($index)"
        >
          <img 
            [src]="img.thumbnail || img.src" 
            [alt]="img.alt" 
            class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
          <div class="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
             <svg class="w-8 h-8 text-white scale-75 group-hover:scale-100 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
             </svg>
          </div>
        </div>
      }
    </div>

    <!-- Lightbox Modal -->
    @if (lightboxOpen()) {
      <div 
        class="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center animate-fade-in"
        role="dialog" 
        aria-modal="true"
        (keydown.escape)="closeLightbox()"
        tabindex="0"
      >
        <!-- Close -->
        <button 
          class="absolute top-4 right-4 p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-colors z-50"
          (click)="closeLightbox()"
        >
          <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>

        <!-- Navigation Prev -->
        <button 
          class="absolute left-4 p-3 text-white/50 hover:text-white hover:bg-white/10 rounded-full transition-colors hidden sm:block"
          (click)="prev()"
        >
          <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
        </button>

        <!-- Image Container -->
        <div class="max-w-[90vw] max-h-[85vh] relative flex flex-col items-center">
           <img 
             [src]="currentImage()?.src" 
             [alt]="currentImage()?.alt" 
             class="max-w-full max-h-[80vh] object-contain rounded shadow-2xl animate-pop-in"
           />
           @if (currentImage()?.caption) {
             <p class="mt-4 text-white/90 text-center font-medium">{{ currentImage()?.caption }}</p>
           }
           <div class="mt-2 text-white/50 text-sm">{{ activeIndex() + 1 }} / {{ images().length }}</div>
        </div>

        <!-- Navigation Next -->
        <button 
          class="absolute right-4 p-3 text-white/50 hover:text-white hover:bg-white/10 rounded-full transition-colors hidden sm:block"
          (click)="next()"
        >
           <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
    }
  `,
    styles: [`
    .animate-fade-in { animation: fadeIn 0.2s ease-out; }
    .animate-pop-in { animation: popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes popIn { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  `]
})
export class PhImageGalleryComponent {
    images = input.required<PhGalleryImage[]>();

    lightboxOpen = signal(false);
    activeIndex = signal(0);

    // Computed current image helper
    currentImage() {
        return this.images()[this.activeIndex()];
    }

    openLightbox(index: number) {
        this.activeIndex.set(index);
        this.lightboxOpen.set(true);
        // document body overflow hidden could happen here in a real app service
    }

    closeLightbox() {
        this.lightboxOpen.set(false);
    }

    next() {
        this.activeIndex.update(i => (i + 1) % this.images().length);
    }

    prev() {
        this.activeIndex.update(i => (i - 1 + this.images().length) % this.images().length);
    }
}
