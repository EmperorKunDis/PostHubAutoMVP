import { Routes } from '@angular/router';
import { OnboardingLayoutComponent } from './onboarding-layout.component';

export const ONBOARDING_ROUTES: Routes = [
  {
    path: '',
    component: OnboardingLayoutComponent,
    children: [
      { path: '', redirectTo: 'company-search', pathMatch: 'full' },
      {
        path: 'company-search',
        loadComponent: () =>
          import('./steps/company-search-step/company-search-step.component').then(
            (m) => m.CompanySearchStepComponent
          ),
      },
      {
        path: 'company-verify',
        loadComponent: () =>
          import('./steps/company-verify-step/company-verify-step.component').then(
            (m) => m.CompanyVerifyStepComponent
          ),
      },
      {
        path: 'company-details',
        loadComponent: () =>
          import('./steps/company-details-step/company-details-step.component').then(
            (m) => m.CompanyDetailsStepComponent
          ),
      },
      {
        path: 'personas-generate',
        loadComponent: () =>
          import('./steps/personas-generate-step/personas-generate-step.component').then(
            (m) => m.PersonasGenerateStepComponent
          ),
      },
      {
        path: 'personas-select',
        loadComponent: () =>
          import('./steps/personas-select-step/personas-select-step.component').then(
            (m) => m.PersonasSelectStepComponent
          ),
      },
      {
        path: 'platforms',
        loadComponent: () =>
          import('./steps/platforms-step/platforms-step.component').then(
            (m) => m.PlatformsStepComponent
          ),
      },
      {
        path: 'subscription',
        loadComponent: () =>
          import('./steps/subscription-step/subscription-step.component').then(
            (m) => m.SubscriptionStepComponent
          ),
      },
      {
        path: 'complete',
        loadComponent: () =>
          import('./steps/complete-step/complete-step.component').then(
            (m) => m.CompleteStepComponent
          ),
      },
    ],
  },
];
