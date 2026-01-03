import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Feature {
  icon: string;
  title: string;
  description: string;
  color: string;
  colorClass: string;
  items: string[];
}

@Component({
  selector: 'app-landing-features',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="features" class="py-32 relative bg-slate-900/30 border-y border-slate-800/50">
      <div class="max-w-7xl mx-auto px-6">
        <!-- Section Header -->
        <div class="text-center max-w-3xl mx-auto mb-20">
          <span class="section-label justify-center">Core Features</span>
          <h2 class="text-4xl md:text-5xl font-bold text-white mt-4 mb-6">
            Vse pro <span class="display-serif text-gradient">skalovatelny</span> content marketing.
          </h2>
          <p class="text-lg text-slate-400">PostHub neni jen planovac. Je to generativni engine, ktery chape DNA vasi znacky a vytvari obsah, ktery rezonuje.</p>
        </div>

        <!-- Feature Grid - 9 Cards -->
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          @for (feature of features; track feature.title) {
            <div class="glass-card p-8 rounded-3xl group interactive-target">
              <div
                class="feature-icon mb-6"
                [style.background]="feature.colorClass + '1a'"
                [style.border]="'1px solid ' + feature.colorClass + '33'"
              >
                @switch (feature.icon) {
                  @case ('persona') {
                    <svg class="w-8 h-8" [style.color]="feature.colorClass" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  }
                  @case ('calendar') {
                    <svg class="w-8 h-8" [style.color]="feature.colorClass" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  }
                  @case ('blog') {
                    <svg class="w-8 h-8" [style.color]="feature.colorClass" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                    </svg>
                  }
                  @case ('social') {
                    <svg class="w-8 h-8" [style.color]="feature.colorClass" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  }
                  @case ('media') {
                    <svg class="w-8 h-8" [style.color]="feature.colorClass" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  }
                  @case ('approval') {
                    <svg class="w-8 h-8" [style.color]="feature.colorClass" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  }
                  @case ('dna') {
                    <svg class="w-8 h-8" [style.color]="feature.colorClass" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                    </svg>
                  }
                  @case ('analytics') {
                    <svg class="w-8 h-8" [style.color]="feature.colorClass" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  }
                  @case ('language') {
                    <svg class="w-8 h-8" [style.color]="feature.colorClass" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                    </svg>
                  }
                }
              </div>
              <h3 class="text-xl font-bold text-white mb-3">{{ feature.title }}</h3>
              <p class="text-slate-400 leading-relaxed mb-6">{{ feature.description }}</p>
              <ul class="space-y-2 text-sm text-slate-300">
                @for (item of feature.items; track item) {
                  <li class="flex items-center gap-2">
                    <div class="w-1.5 h-1.5 rounded-full" [style.background]="feature.colorClass"></div>
                    {{ item }}
                  </li>
                }
              </ul>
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

    .text-gradient {
      background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 40%, #06b6d4 70%, #10b981 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .display-serif {
      font-style: italic;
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

    .glass-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
      opacity: 0;
      transition: opacity 0.4s;
    }

    .glass-card:hover {
      border-color: rgba(59, 130, 246, 0.4);
      box-shadow:
        0 20px 60px -15px rgba(59, 130, 246, 0.2),
        0 0 0 1px rgba(59, 130, 246, 0.1);
      transform: translateY(-6px);
    }

    .glass-card:hover::before {
      opacity: 1;
    }

    .feature-icon {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 4rem;
      height: 4rem;
      border-radius: 1rem;
      transition: all 0.4s ease;
    }

    .feature-icon::before {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: inherit;
      filter: blur(15px);
      opacity: 0.5;
      z-index: -1;
      transition: filter 0.4s;
    }

    .glass-card:hover .feature-icon::before {
      filter: blur(20px);
      opacity: 0.7;
    }
  `],
})
export class LandingFeaturesComponent {
  features: Feature[] = [
    {
      icon: 'persona',
      title: 'AI Persony',
      description: 'Definujte DNA vasi firmy a AI vytvori unikatni autory s vlastnim psychologickym profilem, Jungovym archetypem a MBTI typem.',
      color: 'violet',
      colorClass: '#8b5cf6',
      items: ['Konzistentni Brand Voice', '12 Jungovych archetypu', 'Unikatni writing style'],
    },
    {
      icon: 'calendar',
      title: 'Smart Planovac',
      description: 'AI automaticky navrhne temata na cely mesic dopredu na zaklade trendu, vasich akci a konkurence. Drag & drop kalendar.',
      color: 'blue',
      colorClass: '#3b82f6',
      items: ['Mesicni generovani temat', 'Event-aware planovani', 'Auto-reschedule'],
    },
    {
      icon: 'blog',
      title: 'Blog Engine',
      description: 'Z kazdeho tematu vznikne dlouhy blog post (4-10 stran A4) optimalizovany pro SEO s FAQ sekci a zdroji.',
      color: 'cyan',
      colorClass: '#06b6d4',
      items: ['SEO optimalizace', 'Focus keyword tracking', 'Auto-generated FAQ'],
    },
    {
      icon: 'social',
      title: 'Social Transformer',
      description: 'Kazdy blog post se automaticky transformuje na platformove specificke prispevky respektujici limity a best practices.',
      color: 'green',
      colorClass: '#10b981',
      items: ['6+ platforem', 'Auto-hashtags', 'Platform-native formaty'],
    },
    {
      icon: 'media',
      title: 'Media Factory',
      description: 'Ke kazdemu textu generujeme on-brand vizualy. Od editorskych fotek po kinetic typography videa.',
      color: 'pink',
      colorClass: '#ec4899',
      items: ['AI Image Generation', 'Video clips (Enterprise)', 'Auto-resize pro site'],
    },
    {
      icon: 'approval',
      title: 'Approval Center',
      description: 'Prehledny dashboard pro schvalovani. Temata, blogy, posty i vizualy na jednom miste s rychlymi akcemi.',
      color: 'orange',
      colorClass: '#f97316',
      items: ['Bulk approve', 'Inline editing', 'Rejection feedback'],
    },
    {
      icon: 'dna',
      title: 'Company DNA',
      description: 'AI analyzuje vasi firmu z webu a vytvori hluboky profil - cilova skupina, tone of voice, pain points, konkurence.',
      color: 'amber',
      colorClass: '#f59e0b',
      items: ['Auto web scraping', '30+ data points', 'Competitor analysis'],
    },
    {
      icon: 'analytics',
      title: 'Analytics Dashboard',
      description: 'Sledujte vykon obsahu napric platformami. Engagement, reach, best performing persony a optimalni casy.',
      color: 'rose',
      colorClass: '#f43f5e',
      items: ['Cross-platform metrics', 'Persona performance', 'Trend analysis'],
    },
    {
      icon: 'language',
      title: 'Multi-language',
      description: 'Obsah v cestine, anglictine, nemcine. Kazda persona si zachovava svuj styl i pri prekladu.',
      color: 'indigo',
      colorClass: '#6366f1',
      items: ['CZ, EN, DE (Enterprise)', 'Style-preserving translation', 'Region-specific trends'],
    },
  ];
}
