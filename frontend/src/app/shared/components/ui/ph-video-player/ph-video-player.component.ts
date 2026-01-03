
import { ChangeDetectionStrategy, Component, input, signal, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'ph-video-player',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="relative group rounded-xl overflow-hidden bg-black aspect-video border border-slate-700">
      <video
        #videoRef
        [src]="src()"
        [poster]="poster()"
        class="w-full h-full object-cover"
        (click)="togglePlay()"
        (timeupdate)="onTimeUpdate()"
        (loadedmetadata)="onMetadataLoaded()"
        (ended)="onEnded()"
      ></video>
      
      <!-- Overlay Play Button (Big) -->
      @if (!isPlaying()) {
        <div
          class="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/10 transition-colors cursor-pointer"
          tabindex="0"
          role="button"
          aria-label="Play video"
          (click)="togglePlay()"
          (keydown.enter)="togglePlay()"
          (keydown.space)="togglePlay()"
        >
           <div class="w-16 h-16 rounded-full bg-brand-blue/90 text-white flex items-center justify-center pl-1 shadow-2xl scale-100 hover:scale-110 transition-transform">
             <svg class="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
           </div>
        </div>
      }

      <!-- Controls Bar -->
      <div 
        class="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent transition-opacity duration-300"
        [class.opacity-0]="isPlaying() && !isHovering()"
        [class.opacity-100]="!isPlaying() || isHovering()"
        (mouseenter)="isHovering.set(true)"
        (mouseleave)="isHovering.set(false)"
      >
        <!-- Progress -->
        <div class="relative w-full h-1.5 bg-white/20 rounded-full cursor-pointer mb-4 group/progress" tabindex="0" role="slider" aria-label="Video progress" [attr.aria-valuenow]="progress()" aria-valuemin="0" aria-valuemax="100" (click)="seek($event)" (keydown.enter)="seek($event)">
           <div class="absolute h-full bg-brand-blue rounded-full" [style.width.%]="progress()"></div>
        </div>

        <div class="flex items-center justify-between text-white">
           <div class="flex items-center gap-4">
             <button (click)="togglePlay()" class="hover:text-brand-blue transition-colors">
               @if (isPlaying()) {
                 <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
               } @else {
                 <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
               }
             </button>
             
             <span class="text-xs font-medium font-mono">{{ formatTime(currentTime()) }} / {{ formatTime(duration()) }}</span>
           </div>

           <div class="flex items-center gap-4">
             <button class="hover:text-brand-blue transition-colors" (click)="toggleMute()">
                @if (isMuted()) {
                   <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" stroke-dasharray="20" stroke-dashoffset="0"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" /></svg>
                } @else {
                   <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
                }
             </button>
             <button class="hover:text-brand-blue transition-colors" (click)="toggleFullscreen()">
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" /></svg>
             </button>
           </div>
        </div>
      </div>
    </div>
  `,
})
export class PhVideoPlayerComponent {
    src = input.required<string>();
    poster = input<string>();

    @ViewChild('videoRef') videoRef!: ElementRef<HTMLVideoElement>;

    isPlaying = signal(false);
    isHovering = signal(false);
    isMuted = signal(false);
    duration = signal(0);
    currentTime = signal(0);

    progress = signal(0);

    togglePlay() {
        const vid = this.videoRef.nativeElement;
        if (vid.paused) {
            vid.play();
            this.isPlaying.set(true);
        } else {
            vid.pause();
            this.isPlaying.set(false);
        }
    }

    toggleMute() {
        const vid = this.videoRef.nativeElement;
        vid.muted = !vid.muted;
        this.isMuted.set(vid.muted);
    }

    toggleFullscreen() {
        const vid = this.videoRef.nativeElement;
        if (vid.requestFullscreen) {
            vid.requestFullscreen();
        }
    }

    onTimeUpdate() {
        const vid = this.videoRef.nativeElement;
        this.currentTime.set(vid.currentTime);
        this.progress.set((vid.currentTime / vid.duration) * 100);
    }

    onMetadataLoaded() {
        const vid = this.videoRef.nativeElement;
        this.duration.set(vid.duration);
    }

    onEnded() {
        this.isPlaying.set(false);
    }

    seek(event: MouseEvent) {
        const bar = event.target as HTMLElement;
        const rect = bar.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const percentage = x / rect.width;
        const vid = this.videoRef.nativeElement;
        vid.currentTime = percentage * vid.duration;
    }

    formatTime(seconds: number): string {
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    }
}
