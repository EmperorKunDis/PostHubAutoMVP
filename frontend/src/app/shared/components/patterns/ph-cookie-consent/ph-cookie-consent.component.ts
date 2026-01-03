
import { ChangeDetectionStrategy, Component, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'ph-cookie-consent',
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    @if (!dismissed()) {
      <div class="fixed bottom-0 left-0 right-0 z-[200] p-4 animate-slide-up">
        <div class="max-w-7xl mx-auto bg-slate-900/90 backdrop-blur-md border-t border-slate-700/50 rounded-t-2xl sm:rounded-2xl shadow-2xl p-6 flex flex-col md:flex-row items-start md:items-center gap-6">
          
          <!-- Icon & Text -->
          <div class="flex-1">
             <div class="flex items-center gap-3 mb-2">
               <span class="text-2xl">🍪</span>
               <h3 class="font-semibold text-white">We value your privacy</h3>
             </div>
             <p class="text-sm text-slate-400 leading-relaxed">
               We use cookies to enhance your browsing experience, serve personalized content, and analyze our traffic. By clicking "Accept All", you consent to our use of cookies. 
               <a href="#" class="text-brand-blue hover:text-brand-blue-light underline ml-1">Read Policy</a>
             </p>
          </div>

          <!-- Actions -->
          <div class="flex flex-col sm:flex-row gap-3 w-full md:w-auto flex-shrink-0">
             <button 
               (click)="manage.emit()"
               class="px-4 py-2.5 rounded-lg border border-slate-600 text-slate-300 font-medium hover:bg-slate-800 hover:text-white transition-colors text-sm"
             >
               Manage Preferences
             </button>
             <button
               (click)="acceptAll()"
               class="px-5 py-2.5 rounded-lg bg-brand-blue text-white font-semibold shadow-lg shadow-brand-blue/20 hover:bg-brand-blue-dark transition-all hover:scale-105 active:scale-95 text-sm"
             >
               Accept All
             </button>
          </div>
          
        </div>
      </div>
    }
  `,
    styles: [`
    .animate-slide-up { animation: slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
    @keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
  `]
})
export class PhCookieConsentComponent {
    dismissed = signal(false);

    accept = output<void>();
    manage = output<void>();

    acceptAll() {
        this.dismissed.set(true);
        this.accept.emit();
        // In real app, save to localStorage here
    }
}
