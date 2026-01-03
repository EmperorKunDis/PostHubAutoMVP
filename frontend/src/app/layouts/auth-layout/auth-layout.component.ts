import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-secondary-900 flex">
      <!-- Left side - Branding -->
      <div class="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-600 to-purple-700 p-12 flex-col justify-between">
        <div>
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <span class="text-white font-bold text-xl">PH</span>
            </div>
            <span class="text-white font-bold text-2xl">PostHub</span>
          </div>
        </div>

        <div class="space-y-6">
          <h1 class="text-4xl font-bold text-white leading-tight">
            AI-Powered Content<br />Creation Platform
          </h1>
          <p class="text-white/80 text-lg max-w-md">
            Automatizujte tvorbu obsahu pro sociální sítě s pomocí AI person,
            které píší ve stylu vaší značky.
          </p>

          <div class="grid grid-cols-2 gap-4 pt-6">
            <div class="bg-white/10 backdrop-blur-sm rounded-xl p-4">
              <div class="text-3xl font-bold text-white">100+</div>
              <div class="text-white/70 text-sm">Spokojených klientů</div>
            </div>
            <div class="bg-white/10 backdrop-blur-sm rounded-xl p-4">
              <div class="text-3xl font-bold text-white">10k+</div>
              <div class="text-white/70 text-sm">Vygenerovaných postů</div>
            </div>
          </div>
        </div>

        <div class="text-white/60 text-sm">
          © 2025 PostHub. Všechna práva vyhrazena.
        </div>
      </div>

      <!-- Right side - Auth forms -->
      <div class="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div class="w-full max-w-md">
          <!-- Mobile logo -->
          <div class="lg:hidden mb-8 text-center">
            <div class="inline-flex items-center gap-3">
              <div class="w-10 h-10 bg-gradient-to-br from-primary-500 to-purple-600 rounded-xl flex items-center justify-center">
                <span class="text-white font-bold">PH</span>
              </div>
              <span class="text-white font-bold text-xl">PostHub</span>
            </div>
          </div>

          <router-outlet />
        </div>
      </div>
    </div>
  `,
})
export class AuthLayoutComponent {}
