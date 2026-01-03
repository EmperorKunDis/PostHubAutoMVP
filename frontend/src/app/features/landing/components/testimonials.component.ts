import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Testimonial {
  initials: string;
  initialsGradient: string;
  name: string;
  role: string;
  quote: string;
  tag?: string;
}

@Component({
  selector: 'app-landing-testimonials',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="testimonials" class="py-32 relative bg-slate-900/30 border-y border-slate-800/50">
      <div class="max-w-7xl mx-auto px-6">
        <div class="text-center max-w-3xl mx-auto mb-16">
          <span class="section-label justify-center">Reference</span>
          <h2 class="text-4xl md:text-5xl font-bold text-white mt-4 mb-6">Co říkají naši klienti.</h2>
        </div>

        <!-- Featured Testimonial -->
        <div class="glass-card p-10 rounded-3xl mb-12 relative overflow-hidden interactive-target">
          <div class="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-brand-violet/20 to-transparent rounded-full blur-3xl"></div>
          <div class="relative flex flex-col md:flex-row gap-8 items-center">
            <div class="w-24 h-24 rounded-2xl bg-gradient-to-br from-brand-violet via-brand-blue to-brand-cyan flex items-center justify-center text-white text-3xl font-bold shadow-2xl shadow-brand-violet/30">
              TK
            </div>
            <div class="flex-1 text-center md:text-left">
              <div class="flex items-center justify-center md:justify-start gap-1 text-yellow-400 mb-4">
                @for (star of [1,2,3,4,5]; track star) {
                  <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                }
              </div>
              <p class="text-xl text-white mb-6 leading-relaxed font-light">
                "PostHub transformoval náš přístup k content marketingu. Z 5 hodin denně jsme se dostali na 30 minut schvalování. AI persony jsou tak přesné, že zákazníci nepoznají rozdíl od našeho interního týmu."
              </p>
              <div>
                <div class="font-bold text-white text-lg">Tomáš Krejčí</div>
                <div class="text-brand-cyan">CMO, Enterprise Solutions Group</div>
                <div class="text-sm text-slate-500 mt-1">50+ zaměstnanců • Praha</div>
              </div>
            </div>
          </div>
        </div>

        <div class="grid md:grid-cols-3 gap-8">
          @for (testimonial of testimonials; track testimonial.name) {
            <div class="glass-card p-8 rounded-3xl interactive-target group">
              <div class="flex items-center justify-between mb-6">
                <div class="flex items-center gap-1 text-yellow-400">
                  @for (star of [1,2,3,4,5]; track star) {
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                  }
                </div>
                <span class="text-xs font-mono text-slate-500 bg-slate-800/50 px-2 py-1 rounded">{{ testimonial.tag }}</span>
              </div>
              <p class="text-slate-300 mb-6 leading-relaxed">
                "{{ testimonial.quote }}"
              </p>
              <div class="flex items-center gap-3 pt-4 border-t border-slate-700/50">
                <div class="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold" [ngClass]="testimonial.initialsGradient">
                  {{ testimonial.initials }}
                </div>
                <div>
                  <div class="font-bold text-white">{{ testimonial.name }}</div>
                  <div class="text-sm text-slate-500">{{ testimonial.role }}</div>
                </div>
              </div>
            </div>
          }
        </div>
      </div>
    </section>
  `,
  styles: [`
    :host { display: block; }
    
    .section-label {
      font-family: 'IBM Plex Mono', monospace;
      text-transform: uppercase;
      letter-spacing: 0.25em;
      font-size: 0.7rem;
      font-weight: 600;
      color: #60a5fa;
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .section-label::before {
      content: '';
      width: 2.5rem;
      height: 1px;
      background: linear-gradient(90deg, #60a5fa, transparent);
    }

    .section-label::after {
      content: '';
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(96, 165, 250, 0.125), transparent);
    }

    .glass-card {
      background: linear-gradient(145deg, rgba(30, 41, 59, 0.4) 0%, rgba(15, 23, 42, 0.6) 100%);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(148, 163, 184, 0.08);
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
    }

    .glass-card:hover {
      border-color: rgba(59, 130, 246, 0.4);
      box-shadow: 0 20px 60px -15px rgba(59, 130, 246, 0.2), 0 0 0 1px rgba(59, 130, 246, 0.1);
      transform: translateY(-6px);
    }
  `]
})
export class LandingTestimonialsComponent {
  testimonials: Testimonial[] = [
    {
      initials: 'JN',
      initialsGradient: 'bg-gradient-to-br from-brand-violet to-brand-blue',
      name: 'Jan Novák',
      role: 'CEO, TechStart s.r.o.',
      tag: 'STARTUP',
      quote: 'PostHub nám ušetřil 20+ hodin týdně na content marketingu. AI persony jsou neuvěřitelně konzistentní a obsah je lepší než co jsme dělali ručně.'
    },
    {
      initials: 'PD',
      initialsGradient: 'bg-gradient-to-br from-brand-orange to-brand-pink',
      name: 'Petr Dvořák',
      role: 'Konzultant, InnovateCZ',
      tag: 'FREELANCER',
      quote: 'Konečně můžu publikovat na LinkedInu pravidelně bez toho, abych seděl hodiny nad textem. Persony píší lépe než já sám.'
    },
    {
      initials: 'MK',
      initialsGradient: 'bg-gradient-to-br from-brand-cyan to-brand-green',
      name: 'Marie Králová',
      role: 'Founder, GrowthLab Agency',
      tag: 'AGENTURA',
      quote: 'Jako agentura spravujeme 30+ klientů. PostHub nám umožňuje škálovat bez najímání dalších lidí. ROI je neuvěřitelný.'
    },
    {
      initials: 'LH',
      initialsGradient: 'bg-gradient-to-br from-brand-green to-brand-cyan',
      name: 'Lucie Horáková',
      role: 'Marketing Director, ModaPlus',
      tag: 'ECOMMERCE',
      quote: 'Náš e-shop zaznamenal 340% nárůst engagement rate na sociálních sítích. PostHub generuje produktové příspěvky, které skutečně prodávají.'
    },
    {
      initials: 'KS',
      initialsGradient: 'bg-gradient-to-br from-brand-pink to-brand-orange',
      name: 'Kateřina Svobodová',
      role: 'Compliance Manager, PaySecure',
      tag: 'FINTECH',
      quote: 'V regulovaném prostředí je konzistence klíčová. PostHub zajišťuje, že každý příspěvek splňuje naše compliance požadavky.'
    },
    {
      initials: 'RM',
      initialsGradient: 'bg-gradient-to-br from-brand-cyan to-brand-blue',
      name: 'Dr. Robert Malý',
      role: 'Primář, Soukromá klinika',
      tag: 'HEALTHCARE',
      quote: 'Naše zdravotnické zařízení potřebovalo profesionální komunikaci. PostHub nám pomohl budovat důvěru pacientů online.'
    }
  ];
}
