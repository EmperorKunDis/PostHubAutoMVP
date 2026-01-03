import {
  Component,
  AfterViewInit,
  ViewChild,
  ElementRef,
  OnDestroy,
  Inject,
  PLATFORM_ID,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LandingHeaderNavComponent } from './components/header-nav.component';
import { LandingHeroComponent } from './components/hero-section.component';
import { LandingPlatformsSectionComponent } from './components/platforms-section.component';
import { LandingFeaturesComponent } from './components/features-grid.component';
import { LandingPricingComponent } from './components/pricing-table.component';
import { LandingTestimonialsComponent } from './components/testimonials.component';
import { LandingFaqComponent } from './components/faq.component';
import { LandingCtaComponent } from './components/cta-footer.component';
import { LandingFooterComponent } from './components/footer.component';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    LandingHeaderNavComponent,
    LandingHeroComponent,
    LandingPlatformsSectionComponent,
    LandingFeaturesComponent,
    LandingPricingComponent,
    LandingTestimonialsComponent,
    LandingFaqComponent,
    LandingCtaComponent,
    LandingFooterComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Ambient Background -->
    <div class="ambient-mesh">
      <div class="mesh-blob blob-1"></div>
      <div class="mesh-blob blob-2"></div>
      <div class="mesh-blob blob-3"></div>
      <div class="mesh-blob blob-4"></div>
    </div>

    <!-- Grid Pattern -->
    <div class="grid-pattern"></div>

    <!-- Interactive Particle Canvas -->
    <canvas #particleCanvas class="particle-canvas"></canvas>

    <!-- Content -->
    <div class="content-layer relative z-10">
      <app-landing-header-nav />
      <app-landing-hero />
      <app-landing-platforms-section />
      <app-landing-features />
      <app-landing-pricing />
      <app-landing-testimonials />
      <app-landing-faq />
      <app-landing-cta />
      <app-landing-footer />
    </div>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
      background-color: #020617;
      color: #e2e8f0;
      overflow-x: hidden;
      -webkit-font-smoothing: antialiased;
    }

    .ambient-mesh {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: -1;
      pointer-events: none;
      overflow: hidden;
    }

    .mesh-blob {
      position: absolute;
      filter: blur(120px);
      opacity: 0.3;
      animation: float 15s ease-in-out infinite alternate;
      will-change: transform;
    }

    .blob-1 {
      top: -15%;
      left: -15%;
      width: 60vw;
      height: 60vw;
      background: radial-gradient(circle, rgba(139, 92, 246, 0.2) 0%, transparent 70%);
      animation-delay: 0s;
    }

    .blob-2 {
      bottom: -15%;
      right: -15%;
      width: 70vw;
      height: 70vw;
      background: radial-gradient(circle, rgba(6, 182, 212, 0.15) 0%, transparent 70%);
      animation-delay: -5s;
    }

    .blob-3 {
      top: 30%;
      left: 40%;
      width: 50vw;
      height: 50vw;
      background: radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, transparent 70%);
      animation-delay: -3s;
    }

    .blob-4 {
      top: 60%;
      left: 10%;
      width: 40vw;
      height: 40vw;
      background: radial-gradient(circle, rgba(16, 185, 129, 0.1) 0%, transparent 70%);
      animation-delay: -7s;
    }

    @keyframes float {
      0%, 100% {
        transform: translateY(0) rotate(0deg);
      }
      50% {
        transform: translateY(-20px) rotate(2deg);
      }
    }

    .grid-pattern {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-image:
        linear-gradient(rgba(148, 163, 184, 0.03) 1px, transparent 1px),
        linear-gradient(90deg, rgba(148, 163, 184, 0.03) 1px, transparent 1px);
      background-size: 60px 60px;
      pointer-events: none;
      z-index: -1;
    }

    .particle-canvas {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      z-index: 1;
      opacity: 0.9;
    }

    .content-layer {
      position: relative;
      z-index: 10;
    }
  `],
})
export class LandingPageComponent implements AfterViewInit, OnDestroy {
  @ViewChild('particleCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  private ctx!: CanvasRenderingContext2D | null;
  private width = 0;
  private height = 0;
  private animationId: number | null = null;
  private mouseX = -100;
  private mouseY = -100;
  private particles: Particle[] = [];

  private brandColors = [
    { r: 139, g: 92, b: 246 },   // violet
    { r: 59, g: 130, b: 246 },   // blue
    { r: 6, g: 182, b: 212 },    // cyan
    { r: 16, g: 185, b: 129 },   // green
  ];

  constructor(@Inject(PLATFORM_ID) private platformId: string) {}

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.initCanvas();
      this.initEvents();
    }
  }

  ngOnDestroy(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
    }
  }

  private initCanvas(): void {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d');
    if (!this.ctx) return;

    this.resize();

    for (let i = 0; i < 80; i++) {
      this.particles.push(new Particle(this.width, this.height, this.brandColors));
    }

    this.animate();
  }

  private initEvents(): void {
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY + window.scrollY;
    });
  }

  private resize(): void {
    if (!this.ctx) return;
    this.width = this.canvasRef.nativeElement.width = window.innerWidth;
    this.height = this.canvasRef.nativeElement.height = window.innerHeight;
  }

  private animate(): void {
    if (!this.ctx) return;

    this.ctx.clearRect(0, 0, this.width, this.height);

    this.particles.forEach((p) => {
      p.update(this.width, this.height, this.mouseX, this.mouseY);
      p.draw(this.ctx!);
    });

    this.animationId = requestAnimationFrame(() => this.animate());
  }
}

class Particle {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  maxAlpha: number;
  color: { r: number; g: number; b: number };

  constructor(
    width: number,
    height: number,
    private brandColors: { r: number; g: number; b: number }[]
  ) {
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    this.size = Math.random() * 3 + 1;
    this.vx = (Math.random() - 0.5) * 0.3;
    this.vy = (Math.random() - 0.5) * 0.3;
    this.life = 0;
    this.maxLife = Math.random() * 200 + 100;
    this.maxAlpha = Math.random() * 0.2 + 0.05;
    this.color = brandColors[Math.floor(Math.random() * brandColors.length)];
  }

  reset(width: number, height: number): void {
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    this.size = Math.random() * 3 + 1;
    this.vx = (Math.random() - 0.5) * 0.3;
    this.vy = (Math.random() - 0.5) * 0.3;
    this.life = 0;
    this.maxLife = Math.random() * 200 + 100;
    this.maxAlpha = Math.random() * 0.2 + 0.05;
    this.color = this.brandColors[Math.floor(Math.random() * this.brandColors.length)];
  }

  update(width: number, height: number, mouseX: number, mouseY: number): void {
    this.x += this.vx;
    this.y += this.vy;
    this.life++;

    const dx = mouseX - this.x;
    const dy = (mouseY - window.scrollY) - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 150) {
      const force = (150 - dist) / 150 * 0.03;
      this.vx -= dx * force;
      this.vy -= dy * force;
    }

    this.vx *= 0.99;
    this.vy *= 0.99;

    if (this.life > this.maxLife || this.x < -50 || this.x > width + 50 || this.y < -50 || this.y > height + 50) {
      this.reset(width, height);
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    const alpha = this.life < 50
      ? (this.life / 50) * this.maxAlpha
      : Math.max(0, ((this.maxLife - this.life) / (this.maxLife - 50)) * this.maxAlpha);

    if (alpha <= 0) return;

    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${alpha})`;
    ctx.fill();
  }
}
