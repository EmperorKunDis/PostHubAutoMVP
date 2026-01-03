import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-landing-hero',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="relative pt-32 pb-24 px-6 min-h-screen flex items-center">
      <div class="max-w-7xl mx-auto w-full relative z-10">
        <div class="grid lg:grid-cols-2 gap-16 items-center">
          <!-- Left Column - Text -->
          <div class="text-center lg:text-left">
            <!-- Status Badge -->
            <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/50 border border-slate-700/50 backdrop-blur-sm mb-8 animate-fade-in-up interactive-target">
              <span class="flex h-2 w-2 rounded-full bg-emerald-500 relative">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
              </span>
              <span class="text-xs font-mono font-medium text-slate-300">V3.0: Multi-Language AI Personas</span>
              <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </div>

            <!-- Main Headline -->
            <h1 class="text-5xl md:text-6xl xl:text-7xl font-extrabold text-white tracking-tight mb-6 leading-[1.1] animate-fade-in-up" style="animation-delay: 100ms;">
              <span class="display-serif text-gradient">Automatizujte</span>
              <br />
              svou obsahovou
              <br />
              <span class="relative inline-block">
                strategii
                <svg class="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 12" fill="none">
                  <path d="M2 8 Q 50 2, 100 8 T 198 8" stroke="url(#hero-underline)" stroke-width="3" stroke-linecap="round" />
                  <defs>
                    <linearGradient id="hero-underline" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stop-color="#8b5cf6" />
                      <stop offset="50%" stop-color="#3b82f6" />
                      <stop offset="100%" stop-color="#06b6d4" />
                    </linearGradient>
                  </defs>
                </svg>
              </span>
            </h1>

            <p class="text-lg md:text-xl text-slate-400 max-w-xl mx-auto lg:mx-0 mb-10 leading-relaxed animate-fade-in-up" style="animation-delay: 200ms;">
              PostHub vytváří <strong class="text-white">AI persony</strong>, plánuje témata na měsíce dopředu a generuje kompletní obsahové balíčky včetně
              <strong class="text-white">blogů, social postů a grafiky</strong>.
            </p>

            <!-- CTA Button -->
            <div class="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-12 animate-fade-in-up" style="animation-delay: 300ms;">
              <a
                routerLink="/auth/register"
                class="btn-gradient w-full sm:w-auto px-8 py-4 rounded-2xl text-white font-bold text-lg shadow-xl flex items-center justify-center gap-3 interactive-target"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Začít 14denní trial
              </a>
            </div>

            <!-- Trust Indicators -->
            <div class="animate-fade-in-up" style="animation-delay: 400ms;">
              <p class="text-xs text-slate-500 mb-4 font-mono uppercase tracking-wider">Důvěřují nám inovativní firmy</p>
              <div class="flex items-center justify-center lg:justify-start gap-8 opacity-50">
                <div class="text-slate-400 font-bold text-lg">TechStart</div>
                <div class="text-slate-400 font-bold text-lg">InnovateCZ</div>
                <div class="text-slate-400 font-bold text-lg">GrowthLab</div>
              </div>
            </div>
          </div>

          <!-- Right Column - Dashboard Preview -->
          <div class="relative animate-fade-in-right interactive-target" style="animation-delay: 300ms;">
            <div class="absolute inset-0 bg-gradient-brand opacity-10 blur-[80px] rounded-full"></div>

            <div class="relative glass-card rounded-3xl p-8 border-2 border-slate-800/50 shadow-2xl">
              <!-- Dashboard Header -->
              <div class="flex items-center justify-between mb-6">
                <div class="flex items-center gap-3">
                  <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-600 flex items-center justify-center shadow-lg">
                    <svg class="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <div>
                    <div class="font-bold text-white">Váš Dashboard</div>
                    <div class="text-xs text-slate-400 font-mono flex items-center gap-2">
                      <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      Prosinec 2025
                    </div>
                  </div>
                </div>
                <span class="status-badge status-ready">Vše připraveno</span>
              </div>

              <!-- Content Ready Section -->
              <div class="space-y-4">
                <div class="p-5 bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 rounded-xl border border-emerald-500/20">
                  <div class="flex items-center gap-2 mb-3">
                    <svg class="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span class="text-sm font-semibold text-emerald-400">Kontent na příští měsíc</span>
                  </div>
                  <div class="text-white font-bold text-lg mb-2">24 postů připraveno</div>
                  <div class="flex flex-wrap gap-2 text-xs">
                    <span class="px-2 py-1 bg-slate-900/60 rounded-md text-slate-300">6 sociálních sítí</span>
                    <span class="px-2 py-1 bg-slate-900/60 rounded-md text-slate-300">3 jazyky</span>
                    <span class="px-2 py-1 bg-slate-900/60 rounded-md text-slate-300">3 dceřiné firmy</span>
                  </div>
                </div>

                <!-- Pending Approvals -->
                <div class="grid grid-cols-2 gap-3">
                  <div class="p-4 bg-slate-900/40 rounded-xl border border-slate-700/50">
                    <div class="flex items-center gap-2 mb-2">
                      <svg class="w-4 h-4 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span class="text-xs text-slate-400">K schválení</span>
                    </div>
                    <div class="text-lg font-bold text-white">3 posty</div>
                  </div>

                  <div class="p-4 bg-slate-900/40 rounded-xl border border-slate-700/50">
                    <div class="flex items-center gap-2 mb-2">
                      <svg class="w-4 h-4 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      <span class="text-xs text-slate-400">Videa</span>
                    </div>
                    <div class="text-lg font-bold text-white">2 videa</div>
                  </div>
                </div>

                <!-- Messages & Reports -->
                <div class="p-4 bg-slate-900/40 rounded-xl border border-slate-700/50">
                  <div class="flex items-center justify-between mb-3">
                    <div class="flex items-center gap-2">
                      <svg class="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <span class="text-xs text-slate-400">Od vašeho marketéra</span>
                    </div>
                    <span class="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-xs font-bold rounded-full">1 nová</span>
                  </div>
                  <div class="text-sm text-slate-300">Připravený souhrn za letošní rok</div>
                </div>
              </div>

              <!-- Time Spent Stats -->
              <div class="mt-6 pt-6 border-t border-slate-800/50">
                <div class="flex items-center gap-2 mb-3">
                  <svg class="w-4 h-4 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span class="text-xs font-semibold text-yellow-400 uppercase tracking-wider">Váš čas na PostHubu</span>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <div class="text-sm text-slate-400 mb-1">Prosinec 2025</div>
                    <div class="text-2xl font-bold text-white font-mono">7:33</div>
                    <div class="text-xs text-slate-500">minut</div>
                  </div>
                  <div>
                    <div class="text-sm text-slate-400 mb-1">Celkem od března</div>
                    <div class="text-2xl font-bold text-white font-mono">48:19</div>
                    <div class="text-xs text-slate-500">minut</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Problem/Solution Section -->
    <section id="how-it-works" class="py-32 relative">
      <div class="max-w-7xl mx-auto px-6">
        <div class="grid lg:grid-cols-2 gap-16 items-center">
          <!-- Problem Column -->
          <div class="glass-card p-10 rounded-3xl border-red-500/20 interactive-target">
            <div class="flex items-center gap-3 mb-6">
              <div class="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center">
                <svg class="w-6 h-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <span class="text-xs font-mono font-bold text-red-400 uppercase tracking-wider">Problém</span>
            </div>

            <h3 class="text-2xl font-bold text-white mb-6">Content marketing je drahý, nekonzistentní a časově náročný.</h3>

            <ul class="space-y-4">
              @for (problem of problems; track problem.title) {
                <li class="flex items-start gap-3">
                  <span class="text-red-400 mt-1">✕</span>
                  <div>
                    <div class="font-semibold text-white">{{ problem.title }}</div>
                    <div class="text-sm text-slate-400">{{ problem.description }}</div>
                  </div>
                </li>
              }
            </ul>
          </div>

          <!-- Solution Column -->
          <div class="glass-card p-10 rounded-3xl border-emerald-500/20 interactive-target">
            <div class="flex items-center gap-3 mb-6">
              <div class="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <svg class="w-6 h-6 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span class="text-xs font-mono font-bold text-emerald-500 uppercase tracking-wider">Řešení PostHub</span>
            </div>

            <h3 class="text-2xl font-bold text-white mb-6">Plně automatizovaný content engine s AI personami.</h3>

            <ul class="space-y-4">
              @for (solution of solutions; track solution.title) {
                <li class="flex items-start gap-3">
                  <span class="text-emerald-500 mt-1">✓</span>
                  <div>
                    <div class="font-semibold text-white">{{ solution.title }}</div>
                    <div class="text-sm text-slate-400">{{ solution.description }}</div>
                  </div>
                </li>
              }
            </ul>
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

    .bg-gradient-brand {
      background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 35%, #06b6d4 65%, #10b981 100%);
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

    .btn-gradient {
      background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 35%, #06b6d4 65%, #10b981 100%);
      background-size: 200% 200%;
      transition: all 0.4s ease;
      position: relative;
      overflow: hidden;
    }

    .btn-gradient::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
      transition: left 0.5s ease;
    }

    .btn-gradient:hover::before {
      left: 100%;
    }

    .btn-gradient:hover {
      background-position: 100% 50%;
      transform: translateY(-2px);
      box-shadow: 0 10px 40px -10px rgba(139, 92, 246, 0.5);
    }

    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      padding: 0.25rem 0.75rem;
      border-radius: 9999px;
      font-size: 0.65rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .status-badge::before {
      content: '';
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
    }

    .status-generating {
      background: rgba(139, 92, 246, 0.1);
      color: #a78bfa;
      border: 1px solid rgba(139, 92, 246, 0.2);
    }

    .status-ready {
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
      border: 1px solid rgba(16, 185, 129, 0.2);
    }

    .animate-fade-in-up {
      animation: fadeInUp 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
    }

    .animate-fade-in-right {
      animation: fadeInRight 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
    }

    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes fadeInRight {
      from {
        opacity: 0;
        transform: translateX(30px);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }
  `],
})
export class LandingHeroComponent {
  platforms = [
    { name: 'LinkedIn', icon: '<svg fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>' },
    { name: 'Instagram', icon: '<svg fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>' },
    { name: 'X / Twitter', icon: '<svg fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>' },
    { name: 'Facebook', icon: '<svg fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>' },
    { name: 'TikTok', icon: '<svg fill="currentColor" viewBox="0 0 24 24"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>' },
    { name: 'YouTube', icon: '<svg fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>' },
  ];

  problems = [
    { title: 'Nekonzistentní publikování', description: 'Obsah vychází nepravidelně, engagement klesá' },
    { title: 'Generický obsah bez osobnosti', description: 'Každý post zní stejně, chybí brand voice' },
    { title: 'Hodiny strávené psaním a designem', description: 'Drahý marketér nebo hodiny vlastního času' },
    { title: 'Chybí strategie a plánování', description: 'Ad-hoc posty bez návaznosti' },
  ];

  solutions = [
    { title: 'AI Persony s konzistentním hlasem', description: 'Každá persona má svůj styl, tón a zaměření' },
    { title: 'Automatické měsíční plánování', description: 'AI navrhne témata na celý měsíc dopředu' },
    { title: 'Blog → Social transformace', description: 'Z jednoho tématu 6+ obsahových kusů' },
    { title: 'Vizuály a videa automaticky', description: 'Grafika ke každému postu (PRO+)' },
  ];
}
