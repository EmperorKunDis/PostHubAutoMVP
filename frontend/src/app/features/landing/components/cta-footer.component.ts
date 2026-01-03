import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-landing-cta',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="py-32 px-6 relative">
      <div class="absolute inset-0 bg-gradient-glow pointer-events-none"></div>
      <div class="max-w-4xl mx-auto relative z-10">
        <div class="gradient-border-wrap interactive-target">
          <div class="bg-slate-900 rounded-[1.4rem] p-12 md:p-16 text-center">
            <h2 class="text-4xl md:text-5xl font-bold text-white mb-6">
              Přestaňte psát obsah. <br />
              <span class="display-serif text-gradient">Začněte ho schvalovat.</span>
            </h2>
            <p class="text-xl text-slate-400 mb-10 max-w-2xl mx-auto">Připojte se k firmám, které automatizují svůj růst s PostHub. 14 dní zdarma, žádná kreditní karta.</p>
            <div class="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a routerLink="/auth/register" class="btn-gradient w-full sm:w-auto px-10 py-5 rounded-2xl text-white font-bold text-lg flex items-center justify-center gap-3 interactive-target">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                Začít 14denní trial zdarma
              </a>
            </div>
            <p class="text-xs text-slate-500 mt-6">Bez kreditní karty • Zrušení kdykoliv • GDPR compliant</p>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    :host { display: block; }
    
    .text-gradient {
      background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 40%, #06b6d4 70%, #10b981 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .display-serif {
      font-style: italic;
    }

    .bg-gradient-glow {
      background: radial-gradient(circle at center, rgba(59, 130, 246, 0.15) 0%, transparent 70%);
    }

    .gradient-border-wrap {
      position: relative;
      background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 35%, #06b6d4 65%, #10b981 100%);
      padding: 2px;
      border-radius: 1.5rem;
    }

    .btn-gradient {
      background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 35%, #06b6d4 65%, #10b981 100%);
      background-size: 200% 200%;
      transition: all 0.4s ease;
      position: relative;
      overflow: hidden;
    }

    .btn-gradient:hover {
      background-position: 100% 50%;
      transform: translateY(-2px);
      box-shadow: 0 10px 40px -10px rgba(139, 92, 246, 0.5);
    }
  `]
})
export class LandingCtaComponent { }
