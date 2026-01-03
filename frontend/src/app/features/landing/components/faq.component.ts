import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

@Component({
  selector: 'app-landing-faq',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="faq" class="py-32 relative">
      <div class="max-w-4xl mx-auto px-6">
        <div class="text-center mb-16">
          <span class="section-label justify-center">FAQ</span>
          <h2 class="text-4xl md:text-5xl font-bold text-white mt-4 mb-6">Často kladené otázky.</h2>
        </div>

        <div class="space-y-4">
          @for (item of faqs; track item.id) {
            <div class="glass-card rounded-2xl overflow-hidden interactive-target">
              <button
                class="faq-trigger w-full p-6 text-left flex items-center justify-between"
                (click)="toggleFaq(item.id)"
              >
                <span class="font-bold text-white">{{ item.question }}</span>
                <svg
                  class="faq-icon w-5 h-5 text-slate-400 transition-transform duration-300"
                  [class.rotate-180]="isOpen(item.id)"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              @if (isOpen(item.id)) {
                <div class="faq-content px-6 pb-6 transition-all duration-300">
                  <p class="text-slate-400">{{ item.answer }}</p>
                </div>
              }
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
    }

    .glass-card:hover {
      border-color: rgba(59, 130, 246, 0.4);
      box-shadow: 0 20px 60px -15px rgba(59, 130, 246, 0.2), 0 0 0 1px rgba(59, 130, 246, 0.1);
      transform: translateY(-2px);
    }
  `]
})
export class LandingFaqComponent {
  /** Signal tracking which FAQ item is open (null means all closed) */
  private openFaqId = signal<string | null>(null);

  faqs: FaqItem[] = [
    {
      id: 'onboarding',
      question: 'Jak dlouho trvá onboarding?',
      answer: 'Celý onboarding trvá přibližně 5-10 minut. AI automaticky stáhne informace o vaší firmě, vygeneruje persóny a připraví první měsíční plán. Vy jen schválíte výsledky.',
    },
    {
      id: 'edit-content',
      question: 'Mohu editovat vygenerovaný obsah?',
      answer: 'Ano, veškerý obsah můžete upravovat před schválením. Máte k dispozici rich text editor pro blogy a inline úpravy pro social posty. Každá změna se ukládá do historie verzí.',
    },
    {
      id: 'ai-models',
      question: 'Jaké AI modely používáte?',
      answer: 'Pro text používáme Gemini 1.5 Pro přes LiteLLM gateway. Pro obrázky Nano Banana a pro videa Google Veo 3 (pouze Enterprise tier). Pro scraping firemních dat využíváme Perplexity API.',
    },
    {
      id: 'cancel',
      question: 'Mohu zrušit předplatné kdykoliv?',
      answer: 'Ano, předplatné můžete zrušit kdykoliv bez penále. Přístup máte do konce zaplaceného období. Data vám exportujeme na vyžádání.',
    },
    {
      id: 'publish',
      question: 'Publikujete přímo na sociální sítě?',
      answer: 'V aktuální verzi připravujeme obsah ke schválení a exportu. Přímá publikace přes API sociálních sítí je na roadmapě pro Q2 2026. Nyní můžete obsah jednoduše kopírovat nebo stáhnout.',
    }
  ];

  /**
   * Check if a FAQ item is currently open
   */
  isOpen(id: string): boolean {
    return this.openFaqId() === id;
  }

  /**
   * Toggle FAQ item open/closed state
   */
  toggleFaq(id: string): void {
    this.openFaqId.update(currentId => currentId === id ? null : id);
  }
}
