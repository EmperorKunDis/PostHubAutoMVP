import { Routes } from '@angular/router';

export const SETTINGS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./settings-layout.component').then((m) => m.SettingsLayoutComponent),
    children: [
      { path: '', redirectTo: 'profile', pathMatch: 'full' },
      {
        path: 'profile',
        loadComponent: () =>
          import('./components/profile-settings.component').then(
            (m) => m.ProfileSettingsComponent
          ),
      },
      {
        path: 'billing',
        loadComponent: () =>
          import('./components/billing-settings.component').then(
            (m) => m.BillingSettingsComponent
          ),
      },
      {
        path: 'team',
        loadComponent: () =>
          import('./components/team-settings.component').then(
            (m) => m.TeamSettingsComponent
          ),
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('./components/notification-settings.component').then(
            (m) => m.NotificationSettingsComponent
          ),
      },
    ],
  },
];
