import { Routes } from '@angular/router';
import { adminGuard, managerGuard, marketerGuard, supervisorGuard } from '../../core/guards/role.guard';

export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    children: [
      // Supervisor Dashboard (default)
      {
        path: '',
        loadComponent: () =>
          import('./supervisor-dashboard.component').then((m) => m.SupervisorDashboardComponent),
        canActivate: [supervisorGuard],
      },
      // Admin Dashboard
      {
        path: 'admin',
        loadComponent: () =>
          import('./admin-dashboard.component').then((m) => m.AdminDashboardComponent),
        canActivate: [adminGuard],
      },
      // Manager Dashboard
      {
        path: 'manager',
        loadComponent: () =>
          import('./manager-dashboard.component').then((m) => m.ManagerDashboardComponent),
        canActivate: [managerGuard],
      },
      // Marketer Dashboard
      {
        path: 'marketer',
        loadComponent: () =>
          import('./marketer-dashboard.component').then((m) => m.MarketerDashboardComponent),
        canActivate: [marketerGuard],
      },
    ],
  },
];
