import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { dashboardRedirectGuard } from './core/guards/dashboard-redirect.guard';

export const routes: Routes = [
  // Public routes
  {
    path: '',
    loadComponent: () =>
      import('./features/landing/landing-page.component').then((m) => m.LandingPageComponent),
  },
  {
    path: 'auth',
    loadChildren: () =>
      import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },

  // Protected routes with main layout
  {
    path: 'app',
    loadComponent: () =>
      import('./layouts/main-layout/main-layout.component').then(
        (m) => m.MainLayoutComponent
      ),
    canActivate: [authGuard],
    children: [
      // Redirect root app to role-specific dashboard
      { path: '', canActivate: [dashboardRedirectGuard], children: [] },

      // Dashboard
      {
        path: 'dashboard',
        loadChildren: () =>
          import('./features/dashboard/dashboard.routes').then(
            (m) => m.DASHBOARD_ROUTES
          ),
      },

      // Companies
      {
        path: 'companies',
        loadChildren: () =>
          import('./features/companies/companies.routes').then(
            (m) => m.COMPANIES_ROUTES
          ),
      },

      // Personas
      {
        path: 'personas',
        loadChildren: () =>
          import('./features/personas/personas.routes').then(
            (m) => m.PERSONAS_ROUTES
          ),
      },

      // Content
      {
        path: 'content',
        loadChildren: () =>
          import('./features/content/content.routes').then(
            (m) => m.CONTENT_ROUTES
          ),
      },

      // Settings
      {
        path: 'settings',
        loadChildren: () =>
          import('./features/settings/settings.routes').then(
            (m) => m.SETTINGS_ROUTES
          ),
      },
    ],
  },

  // Onboarding (protected but without main layout)
  {
    path: 'onboarding',
    loadChildren: () =>
      import('./features/onboarding/onboarding.routes').then(
        (m) => m.ONBOARDING_ROUTES
      ),
    canActivate: [authGuard],
  },

  // Fallback
  { path: '**', redirectTo: '' },
];
